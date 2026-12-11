import listening from '../data/listening.json';
interface AudioRecord {
  id: string;
  name: string;
  file: File;
  created: number;
  sourceId?: string;
}
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("anNhien.audio", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("tracks", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("Đóng các tab An Nhiên cũ rồi thử lại."));
  });
}
async function transaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("tracks", mode),
      request = operation(tx.objectStore("tracks"));
    let result: T;
    request.onsuccess = () => (result = request.result);
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onabort = tx.onerror = () => {
      db.close();
      reject(tx.error || new Error("Chưa lưu được bản thu."));
    };
  });
}
export async function setupAudio(toast: (text: string) => void) {
  const player = document.querySelector<HTMLAudioElement>("#audio-player")!,
    library = document.querySelector<HTMLElement>("#audio-library")!,
    status = document.querySelector<HTMLElement>("#audio-status")!;
  let current = "",
    url = "",
    timer: ReturnType<typeof setTimeout> | undefined,
    deadline = 0,
    lastSaved = 0;
  const savePosition = () => {
    if (current && Number.isFinite(player.currentTime))
      try {
        localStorage.setItem(
          `anNhien.audio.${current}`,
          String(player.currentTime),
        );
      } catch {
        /* Playback remains available without resume. */
      }
  };
  const chantPlayer = document.querySelector<HTMLElement>("#chant-player")!;
  const stopChant = () => chantPlayer?.replaceChildren();
  player.addEventListener("play", stopChant);
  document
    .querySelectorAll<HTMLButtonElement>("[data-builtin-audio],[data-ready-recording]")
    .forEach((button) => {
      button.onclick = async () => {
        savePosition();
        player.pause();
        stopChant();
        if (url) URL.revokeObjectURL(url);
        url = "";
        current = "";
        player.onloadedmetadata = null;
        player.src = button.dataset.builtinAudio || button.dataset.readyRecording!;
        player.loop = button.dataset.audioLoop !== 'false';
        document.querySelector<HTMLInputElement>("#audio-loop")!.checked = player.loop;
        const title=button.dataset.audioTitle || 'Tiếng mõ mộc';
        const creator=button.dataset.audioCreator || 'jonopodmore · CC0';
        status.textContent =
          `Đang chọn: ${title} · ${creator}${player.loop ? ', phát lặp' : ''}`;
        if ("mediaSession" in navigator)
          navigator.mediaSession.metadata = new MediaMetadata({
            title,
            artist: creator,
            album: "An Nhiên",
          });
        try {
          await player.play();
        } catch {
          toast("Âm thanh đã sẵn sàng. Bấm phát để nghe.");
        }
      };
    });
  document
    .querySelectorAll<HTMLButtonElement>("[data-chant-youtube]")
    .forEach((button) => {
      button.onclick = () => {
        savePosition();
        player.pause();
        if (timer) clearTimeout(timer);
        deadline = 0;
        document.querySelector<HTMLSelectElement>("#audio-sleep")!.value = "0";
        stopChant();
        const iframe = document.createElement("iframe");
        const source = new URL(
          `https://www.youtube-nocookie.com/embed/${button.dataset.chantYoutube}`,
        );
        source.searchParams.set("playsinline", "1");
        source.searchParams.set("autoplay", "1");
        source.searchParams.set("origin", location.origin);
        iframe.src = source.href;
        iframe.title = `YouTube: ${button.dataset.title}`;
        iframe.allow =
          "autoplay; encrypted-media; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        chantPlayer.append(iframe);
        chantPlayer.scrollIntoView({ behavior: "smooth", block: "center" });
        const stop = document.createElement("button");
        stop.type = "button";
        stop.className = "button-secondary";
        stop.textContent = "Đóng bản tụng";
        stop.onclick = stopChant;
        chantPlayer.append(stop);
      };
    });
  async function select(track: AudioRecord) {
    savePosition();
    player.pause();
    stopChant();
    if (url) URL.revokeObjectURL(url);
    current = track.id;
    player.loop=false;
    document.querySelector<HTMLInputElement>('#audio-loop')!.checked=false;
    url = URL.createObjectURL(track.file);
    player.src = url;
    const recording=listening.recordings.find(r=>r.id===track.sourceId);
    status.textContent = `Đang chọn: ${track.name} · ${recording ? recording.creator+' · '+recording.license : 'Bản thu do bạn thêm'}`;
    player.onloadedmetadata = () => {
      try {
        const position = Number(
          localStorage.getItem(`anNhien.audio.${current}`),
        );
        if (
          Number.isFinite(position) &&
          position > 0 &&
          position < player.duration
        )
          player.currentTime = position;
      } catch {
        /* Resume is optional; blocked storage must not stop audio. */
      }
    };
    if ("mediaSession" in navigator)
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.name,
        artist: recording ? recording.creator : "Thư viện âm thanh của bạn",
        album: "An Nhiên",
      });
    try {
      await player.play();
    } catch {
      toast("Bản thu đã sẵn sàng. Bấm nút phát để nghe.");
    }
  }
  async function render() {
    const tracks = await transaction<AudioRecord[]>("readonly", (s) =>
      s.getAll(),
    );
    library.replaceChildren();
    if (!tracks.length) {
      const p = document.createElement("p");
      p.textContent =
        "Chưa có bản thu nào. Thêm tệp được phép sử dụng để nghe.";
      p.className = "empty-state";
      library.append(p);
    }
    for (const track of tracks.sort((a, b) => b.created - a.created)) {
      const card = document.createElement("article");
      card.className = "card";
      const title = document.createElement("h3");
      title.textContent = track.name;
      const size = document.createElement("p");
      const recording=listening.recordings.find(r=>r.id===track.sourceId);
      size.textContent = `${(track.file.size / 1024 / 1024).toFixed(1)} MB · ${recording ? recording.creator+' · '+recording.license : 'Bản thu cá nhân'} · Đã lưu trên thiết bị`;
      const row = document.createElement("div");
      row.className = "row";
      const play = document.createElement("button");
      play.className = "button-secondary";
      play.textContent = "Nghe bản thu";
      play.onclick = () => {
        void select(track).catch(() => toast("Chưa mở được bản thu."));
      };
      const remove = document.createElement("button");
      remove.className = "button-secondary";
      remove.textContent = "Xóa bản thu";
      remove.onclick = async () => {
        try {
          await transaction("readwrite", (s) => s.delete(track.id));
          if (current === track.id) {
            player.pause();
            player.removeAttribute("src");
            player.load();
            URL.revokeObjectURL(url);
            url = "";
            current = "";
            status.textContent = "Đã xóa bản thu đang chọn.";
          }
          await render();
        } catch {
          toast("Chưa xóa được bản thu.");
        }
      };
      row.append(play, remove);
      card.append(title, size, row);
      if(recording){const source=document.createElement('a');source.href=recording.sourceUrl;source.textContent='Nguồn và ghi công bản thu';source.target='_blank';source.rel='noopener noreferrer';source.className='source-note';card.append(source);}
      library.append(card);
    }
  }
  document.querySelectorAll<HTMLButtonElement>('[data-download-recording]').forEach(button=>{
    button.addEventListener('click',async()=>{
      const recording=listening.recordings.find(r=>r.id===button.dataset.downloadRecording);if(!recording)return;
      const message=document.querySelector<HTMLElement>(`[data-recording-status="${recording.id}"]`)!;
      button.disabled=true;message.textContent='Đang tải bản thu và kiểm tra tệp…';
      try{
        const response=await fetch(recording.src,{cache:'no-store'});if(!response.ok)throw Error('Chưa tải được bản thu. Kiểm tra kết nối rồi thử lại.');
        const buffer=await response.arrayBuffer();
        if(buffer.byteLength!==recording.bytes)throw Error('Tệp chưa được tải đủ. Bản đang lưu được giữ nguyên.');
        const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(n=>n.toString(16).padStart(2,'0')).join('');
        if(hash!==recording.sha256)throw Error('Tệp tải về không khớp nguồn đã kiểm tra. Chưa lưu tệp này.');
        const file=new File([buffer],`${recording.id}.mp3`,{type:'audio/mpeg'});
        await transaction('readwrite',store=>store.put({id:`licensed:${recording.id}`,sourceId:recording.id,name:recording.title,file,created:Date.now()} satisfies AudioRecord));
        await render();message.textContent='Đã lưu để nghe offline. Mở phần Trên thiết bị của bạn bên dưới.';
      }catch(error){message.textContent=error instanceof Error?error.message:'Chưa lưu được bản thu. Kiểm tra dung lượng trình duyệt.';}
      finally{button.disabled=false;}
    });
  });
  document.querySelector<HTMLInputElement>("#audio-import")!.onchange = async (
    event,
  ) => {
    const input = event.target as HTMLInputElement,
      file = input.files?.[0];
    if (!file) return;
    try {
      if (
        !/\.(mp3|m4a|ogg|wav)$/i.test(file.name) ||
        file.size === 0 ||
        file.size > 100 * 1024 * 1024
      )
        throw new Error("Chọn MP3/M4A/OGG/WAV hợp lệ, không quá 100 MB.");
      status.textContent = "Đang lưu bản thu trên trình duyệt…";
      await transaction("readwrite", (s) =>
        s.put({
          id: crypto.randomUUID(),
          name: file.name,
          file,
          created: Date.now(),
        } satisfies AudioRecord),
      );
      await render();
      status.textContent = "Đã lưu bản thu. Chọn Nghe bản thu để phát.";
      input.value = "";
    } catch (error) {
      status.textContent =
        error instanceof Error
          ? error.message
          : "Chưa lưu được. Kiểm tra dung lượng trình duyệt.";
    }
  };
  document.querySelector<HTMLSelectElement>("#audio-speed")!.onchange = (
    event,
  ) => {
    const speed = Number((event.target as HTMLSelectElement).value);
    player.defaultPlaybackRate = speed;
    player.playbackRate = speed;
  };
  document.querySelector<HTMLInputElement>("#audio-loop")!.onchange = (event) =>
    (player.loop = (event.target as HTMLInputElement).checked);
  document.querySelector<HTMLSelectElement>("#audio-sleep")!.onchange = (
    event,
  ) => {
    if (timer) clearTimeout(timer);
    const minutes = Number((event.target as HTMLSelectElement).value);
    deadline = minutes ? Date.now() + minutes * 60_000 : 0;
    if (minutes) {
      timer = setTimeout(() => {
        player.pause();
        deadline = 0;
        toast("Đã đến giờ hẹn tắt.");
      }, minutes * 60_000);
      toast(`Đã hẹn tắt sau ${minutes} phút.`);
    }
  };
  player.addEventListener("error", () =>
    toast("Trình duyệt chưa giải mã được tệp này. Thử một bản MP3 hợp lệ."),
  );
  player.addEventListener("timeupdate", () => {
    if (Date.now() - lastSaved > 5000) {
      savePosition();
      lastSaved = Date.now();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (deadline && Date.now() >= deadline) {
      player.pause();
      deadline = 0;
    }
  });
  window.addEventListener("pagehide", () => {
    savePosition();
    player.pause();
    stopChant();
    if (timer) clearTimeout(timer);
    if (url) URL.revokeObjectURL(url);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-builtin-audio],[data-ready-recording],[data-download-recording],[data-chant-youtube]').forEach(button=>button.disabled=false);
  for(const id of ['audio-speed','audio-sleep','audio-loop','audio-import']){const control=document.getElementById(id) as HTMLInputElement|HTMLSelectElement|null;if(control)control.disabled=false;}
  try {
    await render();
  } catch {
    status.textContent =
      "Chưa mở được thư viện cá nhân do quyền lưu dữ liệu. Bạn vẫn có thể nghe tiếng mõ và các bài tụng có sẵn.";
  }
}

import {
  createBirthChart,
  parseBirthBackup,
  ASTROLOGY_KEY,
  ASTROLOGY_VERSION,
  MAJOR_DEFINITIONS,
  type BirthInput,
} from "../lib/astrology";
import { label, todayVietnam } from "../lib/calendar";
import readingGuide from '../data/astrology-guide.json';

export function setupAstrology(toast: (message: string) => void) {
  const form = document.querySelector<HTMLFormElement>("#astrology-form");
  if (!form || form.dataset.ready) return;
  form.dataset.ready = "true";
  const field = <T extends HTMLElement = HTMLInputElement>(id: string) =>
    document.getElementById(id) as T;
  const date = field<HTMLInputElement>("birth-date"),
    time = field<HTMLInputElement>("birth-time"),
    gender = field<HTMLSelectElement>("birth-gender"),
    leap = field<HTMLSelectElement>("birth-leap"),
    late = field<HTMLSelectElement>("birth-late"),
    remember = field<HTMLInputElement>("birth-remember"),
    status = field("astrology-status"),
    result = field("astrology-result");
  const text = (tag: string, value: string, className = "") => {
    const e = document.createElement(tag);
    e.textContent = value;
    e.className = className;
    return e;
  };
  const report = (value: string) => {
    status.textContent = value;
    toast(value.length > 65 ? "Xem thông báo dưới biểu mẫu." : value);
  };
  const fill = (birth: BirthInput) => {
    date.value = birth.date;
    time.value = birth.time;
    gender.value = birth.gender;
    leap.value = birth.leapRule;
    late.value = birth.lateZi;
  };
  date.max = todayVietnam();
  field<HTMLFieldSetElement>("astrology-fields").disabled = false;
  let savedBirthExists = false;
  let savedBirthUnreadable = false;
  try {
    const saved = localStorage.getItem(ASTROLOGY_KEY);
    if (saved !== null) {
      savedBirthExists = true;
      fill(parseBirthBackup(saved));
      remember.checked = true;
      status.textContent =
        "Đã đọc hồ sơ sinh đã nhớ. Chọn Lập lá số để tính lại.";
    } else
      status.textContent =
        "Sẵn sàng tính trên thiết bị; không gửi thông tin sinh đi.";
  } catch {
    savedBirthUnreadable = true;
    status.textContent =
      "Chưa đọc được hồ sơ đã lưu. Dữ liệu cũ chưa bị ghi đè; có thể xóa hồ sơ đã nhớ hoặc tiếp tục tính mà không lưu.";
  }
  field("birth-forget").addEventListener("click", () => {
    try {
      localStorage.removeItem(ASTROLOGY_KEY);
      savedBirthExists = false;
      savedBirthUnreadable = false;
      remember.checked = false;
      form.reset();
      result.replaceChildren();
      result.hidden = true;
      report("Đã xóa thông tin sinh đã nhớ và kết quả trên trang này.");
    } catch {
      report(
        "Chưa xóa được hồ sơ. Kiểm tra quyền lưu dữ liệu của trình duyệt rồi thử lại.",
      );
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    result.hidden = true;
    result.replaceChildren();
    try {
      const birth = {
        date: date.value,
        time: time.value,
        gender: gender.value,
        leapRule: leap.value,
        lateZi: late.value,
      };
      const calculated = createBirthChart(birth),
        { chart, lunar, input } = calculated;
      let storageMessage = "";
      if (remember.checked) {
        try {
          if (
            savedBirthExists &&
            !confirm(
              "Thay thông tin sinh đang được nhớ bằng thông tin vừa nhập?",
            )
          )
            storageMessage = " Hồ sơ đã nhớ được giữ nguyên.";
          else {
            localStorage.setItem(
              ASTROLOGY_KEY,
              JSON.stringify({ schema: 1, birth: input }),
            );
            savedBirthExists = true;
            savedBirthUnreadable = false;
            storageMessage = " Đã nhớ hồ sơ trên trình duyệt này.";
          }
        } catch {
          storageMessage =
            " Chưa lưu được hồ sơ; lá số vẫn được tính trong bộ nhớ trang.";
        }
      } else if (savedBirthExists && savedBirthUnreadable) {
        storageMessage =
          " Hồ sơ cũ không đọc được vẫn được giữ nguyên; dùng nút xóa nếu muốn bỏ hồ sơ đó.";
      } else if (savedBirthExists) {
        try {
          localStorage.removeItem(ASTROLOGY_KEY);
          savedBirthExists = false;
        } catch {
          storageMessage =
            " Chưa xóa được hồ sơ cũ; dùng nút Xóa thông tin sinh đã nhớ để thử lại.";
        }
      }
      const summary = text("section", "", "card stack astrology-summary");
      summary.append(
        text("h2", "Lá số của bạn"),
        text(
          "p",
          `Sinh ngày ${label(input.date)} · ${input.time} UTC+7 · ${input.gender === "male" ? "Nam" : "Nữ"}`,
        ),
        text(
          "p",
          `Ngày dùng an sao: ${label(calculated.effectiveDate)} dương lịch → ${lunar.lunarDay}/${lunar.lunarMonth}${lunar.leap ? " nhuận" : ""}/${lunar.lunarYear} âm lịch Việt Nam.`,
        ),
        text(
          "p",
          `${calculated.polarity} · Đại hạn ${calculated.direction.toLowerCase()} · ${chart.fiveElementsClass}`,
        ),
        text(
          "p",
          `Mệnh tại ${chart.earthlyBranchOfSoulPalace} · Thân tại ${chart.earthlyBranchOfBodyPalace} · Mệnh chủ: ${chart.soul} · Thân chủ: ${chart.body}`,
        ),
        text(
          "p",
          `Quy ước tháng nhuận: ${input.leapRule === "split" ? "từ ngày 16 tính tháng kế" : "giữ số tháng"}. Tý muộn: ${input.lateZi === "next" ? "ngày Việt Nam kế tiếp" : "giữ ngày sinh"}. iztro ${ASTROLOGY_VERSION}.`,
          "source-note",
        ),
      );
      const outputTitle = text("h2", "12 cung và các sao đã an");
      outputTitle.id = "astrology-chart-heading";
      const grid = text("div", "", "astrology-grid");
      grid.setAttribute("aria-labelledby", outputTitle.id);
      const quick=document.createElement('nav');quick.className='astrology-palace-nav';quick.setAttribute('aria-label','Đi đến cung trên lá số');
      for(const palace of chart.palaces){const link=document.createElement('a');link.href=`#cung-${palace.index}`;link.textContent=palace.name;quick.append(link);}
      for (const palace of chart.palaces) {
        const card = text(
          "section",
          "",
          `card astrology-palace${palace.name === "Mệnh" ? " is-soul" : ""}`,
        );
        card.dataset.palaceIndex = String(palace.index);
        card.id=`cung-${palace.index}`;
        card.append(
          text(
            "p",
            `${palace.heavenlyStem} ${palace.earthlyBranch}${palace.isBodyPalace ? " · THÂN" : ""}`,
            "eyebrow",
          ),
          text("h3", palace.name),
        );
        const definition=readingGuide.palaces.find(p=>p.name===palace.name);if(definition)card.append(text('p',definition.description,'astrology-palace-meaning'));
        const formatStar = (star: (typeof palace.majorStars)[number]) =>
          `${star.name}${star.brightness ? ` · ${star.brightness}` : ""}${star.mutagen ? ` · Hóa ${star.mutagen}` : ""}`;
        const major = palace.majorStars.filter((s) => s.type === "major");
        card.append(
          text(
            "p",
            major.length
              ? major.map(formatStar).join("\n")
              : "Vô chính diệu (không có chính tinh tại cung này)",
            "astrology-major",
          ),
        );
        card.append(
          text(
            "p",
            `Đại hạn: ${palace.decadal.range[0]}–${palace.decadal.range[1]} tuổi mụ`,
            "source-note",
          ),
        );
        const details = document.createElement("details");
        details.append(text("summary", "Phụ tinh, vòng sao và liên hệ cung"));
        const dl = document.createElement("dl");
        const pair = (name: string, value: string) =>
          dl.append(text("dt", name), text("dd", value));
        const secondary = [
          ...palace.majorStars.filter((s) => s.type !== "major"),
          ...palace.minorStars,
          ...palace.adjectiveStars,
        ];
        pair(
          "Phụ tinh và tạp diệu",
          secondary.length
            ? secondary.map(formatStar).join(" · ")
            : "Không có sao thuộc nhóm này.",
        );
        pair("Vòng Tràng Sinh", palace.changsheng12);
        pair("Vòng Bác Sĩ", palace.boshi12);
        pair("Vòng Tướng Tiền", palace.jiangqian12);
        pair("Vòng Thái Tuế", palace.suiqian12);
        pair("Tiểu hạn (tuổi mụ)", palace.ages.join(", "));
        const opposite = chart.palaces[(palace.index + 6) % 12],
          triad1 = chart.palaces[(palace.index + 4) % 12],
          triad2 = chart.palaces[(palace.index + 8) % 12];
        pair("Đối cung", `${opposite.name} (${opposite.earthlyBranch})`);
        pair(
          "Hai cung tam hợp",
          `${triad1.name} (${triad1.earthlyBranch}) · ${triad2.name} (${triad2.earthlyBranch})`,
        );
        details.append(dl);
        card.append(details);
        grid.append(card);
      }
      const glossary = text("details", "", "card astrology-result-glossary");
      glossary.append(
        text("summary", "Đọc ký hiệu trên lá số"),
        text(
          "p",
          "Miếu, Vượng, Đắc, Lợi, Bình, Bất, Hãm là các mức độ sáng theo bảng của thư viện. Hóa Lộc, Quyền, Khoa, Kỵ là bốn nhãn tứ hóa theo can năm; không phải kết luận thành bại của một người.",
        ),
        text(
          "p",
          "Đại hạn ghi khoảng tuổi mụ theo quy tắc an sao, không phải số năm còn lại hay dự đoán sự kiện. Các từ khóa dưới đây mô tả biểu tượng truyền thống, không gán tính cách cho bạn.",
        ),
      );
      const defs = text("dl", "", "astrology-glossary");
      for (const [name, definition] of Object.entries(MAJOR_DEFINITIONS)) {
        const item = document.createElement("div");
        item.append(text("dt", name), text("dd", definition));
        defs.append(item);
      }
      glossary.append(defs);
      result.append(summary, outputTitle, quick, grid, glossary);
      result.hidden = false;
      report(
        "Đã lập đủ 12 cung và 14 chính tinh bằng ngày âm Việt đã kiểm tra." +
          storageMessage,
      );
      summary.tabIndex = -1;
      summary.focus({ preventScroll: true });
    } catch (error) {
      report(
        error instanceof Error
          ? error.message
          : "Chưa lập được lá số. Kiểm tra ngày giờ sinh và thử lại.",
      );
    }
  });
}

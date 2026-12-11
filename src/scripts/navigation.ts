export function setupNavigation() {
  const dialog=document.querySelector<HTMLDialogElement>('#navigation-dialog');
  const open=document.querySelector<HTMLButtonElement>('#open-navigation');
  if(!dialog||!open)return;
  open.addEventListener('click',()=>dialog.showModal());
  document.querySelector('#close-navigation')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>open.focus({preventScroll:true}));
  open.disabled=false;
}

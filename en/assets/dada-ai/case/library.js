(() => {
  const root = document.querySelector('#prototype');
  const find = s => root.querySelector(s);
  const modal = find('.lab-picker');
  const main = find('.lab-main');
  const status = find('.lab-status');
  const folders = {
    personal: {name:'My library',group:'Personal'},
    project: {name:'Project review',parent:'personal'},
    team: {name:'Design team',group:'Shared'},
    reviews: {name:'Reviews',parent:'team'},
    research: {name:'Research',group:'Shared',limit:'View only'},
    archive: {name:'Archive',group:'Personal',limit:'Storage full'}
  };
  const keys = Object.keys(folders);
  const roots = keys.filter(k=>!folders[k].parent);
  const children = id => keys.filter(k=>folders[k].parent===id);
  const icons = {
    audio:'<path d="M4 10v4m4-8v12m4-15v18m4-14v10m4-7v4"/>',
    doc:'<rect x="3" y="1" width="18" height="22" fill="white" stroke="#ddd"/><path d="M6 5h9" stroke="#305295"/><path d="M6 9h12M6 11h10M6 13h11M6 17h12M6 19h8" stroke="#778399" stroke-width=".8"/>',
    slides:'<rect x="1" y="4" width="22" height="16" fill="#fff5e9" stroke="#edc6a5"/><path d="M4 8h10M4 11h6M4 13h5" stroke="#a15539" stroke-width="1"/><circle cx="16" cy="14" r="4" fill="#f29a6a" stroke="none"/><path d="M16 14v-4a4 4 0 0 1 4 4Z" fill="#234c55" stroke="none"/>',
    folder:'<path d="M2 6a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v10H2z" fill="currentColor"/>',
    library:'<path d="M4 4v16M9 4v16M14 5l5 14"/>'
  };
  const icon = kind => '<svg aria-hidden="true" class="lab-'+kind+'" viewBox="0 0 24 24">'+icons[kind]+'</svg>';
  const name = k=>folders[k].name;
  const locationName = k=>folders[k].parent ? name(folders[k].parent)+' / '+name(k) : name(k);
  let files, here, picked, action, dest, partial, busy, requested, serial, latest;
  let toastTimer;
  function reset() {
    files = [
      ['doc','Meeting summary','DOCX'],['slides','Review slides','PPTX'],['audio','Meeting recording','MP3']
    ].map(([kind,title,type],id)=>({id,kind,title,type,place:'project'}));
    serial = files.length;
    requested = false;
    openFolder('project');
  }
  const row = (k,attr) => '<button '+attr+'="'+k+'">'+icon('folder')+'<span>'+name(k)+'</span><small>'+(folders[k].limit||'')+'</small> ›</button>';
  function openFolder(k,highlight=[]) {
    here=k;
    latest=highlight;
    picked=new Set();
    status.replaceChildren();
    clearTimeout(toastTimer);
    find(".lab-toast").hidden=true;
    const parent=folders[k].parent;
    find('.lab-locations').innerHTML=['Personal','Shared'].map(group=>
      '<div><small>'+group+'</small>'+roots.filter(i=>folders[i].group===group).map(i=>
      '<button data-go="'+i+'" aria-pressed="'+(i===(parent||k))+'">'+icon('library')+name(i)+'</button>').join('')+'</div>').join('');
    const list=files.filter(f=>f.place===k);
    main.innerHTML='<div class="lab-bread">'+(parent?'<button data-go="'+parent+'">'+name(parent)+'</button> / ':'')+'<strong>'+name(k)+'</strong></div>'+
      '<div class="lab-actions"><span></span><button data-act="Copy">Copy</button><button data-act="Move">Move</button></div>'+
      '<div class="lab-list">'+children(k).map(i=>row(i,'data-go')).join('')+
      list.map(f=>'<label><input type="checkbox" value="'+f.id+'">'+icon(f.kind)+'<span>'+f.title+'</span><small>'+f.type+'</small></label>').join('')+
      (!list.length&&!children(k).length?'<p>No files here yet.</p>':'')+'</div>';
    for(const input of main.querySelectorAll('input')) {
      if(latest.includes(Number(input.value)))input.parentNode.classList.add('lab-arrived');
      input.onchange=()=>{
        if(input.checked)picked.add(Number(input.value));else picked.delete(Number(input.value));
        status.replaceChildren();
        sync();
      };
    }
    sync();
  }
  function sync(){
    find('.lab-actions span').textContent=picked.size?picked.size+' selected':'Select files';
    main.querySelectorAll('[data-act]').forEach(btn=>btn.disabled=!picked.size);
  }
  function panel(title,html){
    modal.innerHTML='<h3 id="picker-title" tabindex="-1">'+title+'</h3>'+html;
    if(!modal.open)modal.showModal();
    modal.querySelector('h3').focus({preventScroll:true});
    modal.scrollTop=0;
  }
  const controls=(primary,attr,back='Cancel',cancel='data-close')=>
    '<div class="lab-controls"><button '+cancel+'>'+back+'</button><button class="lab-primary" '+attr+'>'+primary+'</button></div>';
  function choose(k){
    dest=k;
    const parent=k&&folders[k].parent;
    const trail='<button data-to="">All libraries</button>'+(parent?' / <button data-to="'+parent+'">'+name(parent)+'</button>':'')+' / '+(k?name(k):'');
    const items=k?children(k).map(i=>row(i,'data-to')).join('')+files.filter(f=>f.place===k).map(f=>'<div>'+icon(f.kind)+'<span>'+f.title+'</span></div>').join(''):
      ['Personal','Shared'].map(g=>'<small>'+g+'</small>'+roots.filter(i=>folders[i].group===g).map(i=>row(i,'data-to')).join('')).join('');
    panel(action+' '+picked.size+(picked.size===1?' file':' files'),
      (k?'<div class="lab-bread">'+trail+'</div>':'<p>Choose a destination library</p>')+
      '<div class="lab-list">'+(items||'<p>Empty folder</p>')+'</div>'+
      (picked.size>1?'<label class="lab-sim"><input type="checkbox" '+(partial?'checked':'')+'> Simulate a partial failure</label>':'')+
      (k?controls(action+' here','data-run'+(action==='Move'&&here===k?' disabled':'')):'<button data-close>Cancel</button>'));
  }
  function transfer(){
    const limit=folders[dest].limit;
    if(limit==='View only'){
      panel('Edit access required','<p>Only a manager can grant edit access to Research. This request is simulated.</p>'+
        controls(requested?'Requested':'Request access','data-request'+(requested?' disabled':''),'Other libraries','data-to=""'));
      return;
    }
    if(limit){
      panel('Not enough storage','<p>Archive is full. Choose another library to keep your selection.</p>'+controls('Other libraries','data-to=""'));
      return;
    }
    busy=true;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel(action==='Copy'?'Copying files…':'Moving files…','<img class="lab-wait" src="../assets/dada-ai/case/assets/loading'+(reduced?'-still.png':'.gif')+'" alt=""><p>'+locationName(dest)+'</p>');
    setTimeout(commit,reduced?400:1500);
  }
  function commit(){
    const done=[],renamed=[];
    const batch=files.filter(f=>picked.has(f.id));
    const failed=partial?batch.pop():null;
    for(const f of batch){
      let title=f.title,n=2;
      while(files.some(item=>item.place===dest&&item.title===title))title=f.title+' ('+(n++)+')';
      if(title!==f.title)renamed.push(title);
      const item=action==='Copy'?{...f,id:serial++}:f;
      if(item!==f)files.push(item);
      item.title=title;
      item.place=dest;
      done.push(item.id);
    }
    busy=false;
    modal.close();
    openFolder(here);
    if(failed){
      main.querySelector('input[value="'+failed.id+'"]').click();
      const toast=find('.lab-toast');
      toast.textContent='Partial failure · '+failed.title+' is still selected for retry.';
      toast.hidden=false;
      toastTimer=setTimeout(()=>{toast.hidden=true;},3400);
    }
    const result=done.length+(done.length===1?' file':' files')+(action==='Copy'?' copied':' moved')+' to '+locationName(dest)+'.';
    status.innerHTML='<span>'+result+(renamed.length?' Renamed to '+renamed.join(', ')+'.':'')+(failed?' '+failed.title+' failed and remains selected.':'')+'</span><button data-view>View files →</button>';
    status.querySelector('button').onclick=()=>{openFolder(dest,done);(find('.lab-arrived input')||find('.lab-list input'))?.focus();};
    status.querySelector('button').focus({preventScroll:true});
    status.scrollIntoView({block:'nearest'});
  }
  root.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn||busy)return;
    const data=btn.dataset;
    if('reset' in data)reset();
    if(data.go)openFolder(data.go);
    if(data.act){action=data.act;partial=false;choose('');}
    if('to' in data)choose(data.to);
    if('close' in data)modal.close();
    if('run' in data)transfer();
    if('request' in data){
      requested=true;
      panel('Request simulated','<p>Your files are still selected. Choose another library while you wait.</p>'+controls('Other libraries','data-to=""'));
    }
  });
  modal.onchange=e=>{partial=e.target.checked;};
  modal.oncancel=e=>{if(busy)e.preventDefault();};
  reset();
})();

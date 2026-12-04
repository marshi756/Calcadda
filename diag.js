/* CalcPointer diagnostics: if a script error happens, show it on the page so it can be read and reported. */
(function(){
  var box=null, shown=[];
  function show(msg){
    if(shown.indexOf(msg)>-1) return; shown.push(msg);
    if(!box){
      box=document.createElement('div');
      box.id='cp-diag';
      box.setAttribute('style','position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;background:#7f1d1d;color:#fff;font:12px/1.4 monospace;padding:10px;border-radius:10px;max-height:40vh;overflow:auto;white-space:pre-wrap;');
      var close=document.createElement('button');
      close.textContent='Close';
      close.setAttribute('style','float:right;margin-left:8px;background:#fff;color:#7f1d1d;border:0;border-radius:6px;padding:4px 8px;font-weight:bold;');
      close.onclick=function(){ box.style.display='none'; };
      box.appendChild(close);
      var body=document.createElement('div'); body.id='cp-diag-body'; box.appendChild(body);
      (document.body||document.documentElement).appendChild(box);
    }
    document.getElementById('cp-diag-body').textContent += msg+'\n\n';
  }
  /* capture phase also catches files that failed to load (script, css) */
  window.addEventListener('error',function(e){
    if(e && e.target && e.target!==window && (e.target.tagName==='SCRIPT'||e.target.tagName==='LINK')){
      show('FILE FAILED TO LOAD: '+(e.target.src||e.target.href||'')); return;
    }
  },true);
  window.addEventListener('error',function(e){
    show('JS ERROR: '+(e.message||'')+'\nFile: '+(e.filename||'')+' Line: '+(e.lineno||'')+' Col: '+(e.colno||'')+(e.error&&e.error.stack?'\n'+String(e.error.stack).split('\n').slice(0,3).join('\n'):''));
  });
  window.addEventListener('unhandledrejection',function(e){
    show('PROMISE ERROR: '+(e.reason&&(e.reason.message||e.reason))); 
  });
  var origErr=console.error;
  console.error=function(){ try{ show('CONSOLE: '+Array.prototype.join.call(arguments,' ')); }catch(x){} return origErr.apply(console,arguments); };
  /* Report whether the main calculator script ran at all. */
  window.addEventListener('load',function(){
    setTimeout(function(){
      if(!document.getElementById('cur-slot')) return;
      var sel=document.getElementById('cp-cur');
      if(!sel) show('INFO: header currency list was not built (calc.js did not finish starting).');
      var scripts=[].slice.call(document.scripts).filter(function(s){return /calc\.js/.test(s.src);}).map(function(s){return s.src;});
      show('INFO: calc.js script tag: '+(scripts.join(', ')||'not found'));
      var fields=document.querySelectorAll('#form .f').length;
      if(!fields && document.getElementById('form')) show('INFO: calculator form has no fields (calc.js did not build the form).');
    },1500);
  });
})();

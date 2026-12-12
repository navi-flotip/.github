'use strict';
const waveToggle=document.querySelector('.wave-toggle');
const waveBackground=document.querySelector('.fondo-ondas');
waveToggle.addEventListener('click',()=>{
  const paused=waveBackground.dataset.paused!=='true';
  waveBackground.dataset.paused=String(paused);
  waveToggle.setAttribute('aria-pressed',String(!paused));
  waveToggle.textContent=paused?'Activar ondas':'Pausar ondas';
  waveToggle.setAttribute('aria-label',paused?'Activar ondas del fondo':'Pausar ondas del fondo');
});

import {test,expect} from '@playwright/test';
import {button} from './region-support';
test.use({hasTouch:true,isMobile:true,launchOptions:{args:['--autoplay-policy=user-gesture-required']}});
test('the first finger tap unlocks sound and a block produces an audible signal',async({page})=>{
  await page.addInitScript(()=>{
    const original=AudioContext.prototype.createWaveShaper;
    AudioContext.prototype.createWaveShaper=function(){
      const output=original.call(this), meter=this.createAnalyser();
      output.connect(meter);
      const samples=new Float32Array(meter.fftSize);
      let peak=0;
      document.addEventListener('touchstart',()=>{peak=0},{capture:true});
      setInterval(()=>{meter.getFloatTimeDomainData(samples); for(const v of samples)peak=Math.max(peak,Math.abs(v));document.documentElement.dataset.soundPeak=String(peak);document.documentElement.dataset.soundState=this.state},10);
      return output;
    };
  });
  await page.goto('http://127.0.0.1:5179/');
  await button(page,'Play').tap();
  await expect(page.locator('html')).toHaveAttribute('data-sound-state','running',{timeout:2500});
  for(const name of ['New player','Bright Fox','Create player','Skip'])await button(page,name).tap();
  await button(page,'wave').tap();
  await expect.poll(async()=>Number(await page.locator('html').getAttribute('data-sound-peak'))).toBeGreaterThan(.005);
});
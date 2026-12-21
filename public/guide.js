window.WorkGuide = {
 html:`<div class="work-instructions">
  <p class="guide-intro">诊所负责帮助怪物<strong>适应现代社会</strong>，减少特殊能力对社会环境的影响。</p>
  <section><h2>接诊准备</h2>
   <p>先观察患者，再查阅<strong>药剂登记表</strong>和<strong>药方</strong>，核对症状、原料作用与剂量。</p></section>
  <section><h2>配药原则</h2>
   <p class="guide-keypoint"><span class="guide-star" aria-hidden="true">★</span><strong>每份药剂只能选一种药底。</strong><br>稳定或抑制，两者必选其一。<br>选择不同的药剂可能得到不同的和谐指数。</p>
   <p>按症状选择已掌握的辅助原料，在配药柜中按规定剂量制备。</p></section>
  <section><h2>自动留样</h2><p>每次配药都会自动留样，留样储存在<strong>药剂分析仪</strong>中，便于检查配方及治疗记录。</p></section>
  <section><h2>给药</h2>
   <p>取出药剂后返回诊疗室。核对无误，选择<strong>确认给药</strong>。需要调整配方时，选择<strong>重新配药</strong>。</p></section>
  <section><h2>评估标准</h2>
   <p><strong>和谐指数</strong>越高，表示患者越符合现行社会适应标准。</p></section>
 </div>`,
 collect(){
  if(GameState.flags.workGuideRead)return;
  DialogueJournal.action('读完了入职工作说明。','read-work-guide');GameState.flags.workGuideRead=true;
  Chapter1.collectGuide();
  window.dispatchEvent(new Event('work-guide-read'));
 }
};

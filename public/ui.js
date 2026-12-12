window.UI={
 modal:document.querySelector('#modal'),queue:[],returnFocus:null,
 open(title,content){this.returnFocus=document.activeElement;document.querySelector('#modal-title').textContent=title;const body=document.querySelector('#modal-body');body.replaceChildren();if(typeof content==='string')body.textContent=content;else body.append(content);if(!this.modal.open)this.modal.showModal();window.SceneMotion?.enter(this.modal)},
 close(){if(!this.modal.open)return;if(window.SceneMotion)SceneMotion.change(this.modal,()=>this.modal.close());else this.modal.close()},
 system(text){if(!StoryPrompt.active)return StoryPrompt.show([text])},
 dialogue(lines){this.queue=[...lines];this.next()},
 next(){const row=this.queue.shift();document.querySelector('#dialogue').hidden=!row;if(row){document.querySelector('#speaker').textContent=row.speaker||'内心';document.querySelector('#line').textContent=row.text}},
 openInventory(){const box=document.createElement('div');box.id='inventory';this.open('帆布包 · 随身物品',box);this.renderInventory()},
 renderInventory(){const el=document.querySelector('#inventory');if(!el)return;el.replaceChildren();if(!GameState.inventory.length){const s=document.createElement('span');s.className='muted';s.textContent='物品栏为空';el.append(s)}for(const item of GameState.inventory){const b=document.createElement('button');b.className='inventory-item';const icon=document.createElement('img');icon.src=item.icon||'assets/guide-icon.svg';icon.alt='';const label=document.createElement('span');label.textContent=item.name;b.append(icon,label);b.onclick=()=>{if(item.inspect){item.inspect();return}const box=document.createElement('div');const p=document.createElement('p');p.textContent=item.description||'暂无说明';box.append(p);if(item.image){const img=new Image();img.src=item.image;img.alt=item.name;box.append(img)}if(item.use){const use=document.createElement('button');use.textContent='使用';use.onclick=()=>item.use(GameState,UI);box.append(use)}this.open(item.name,box)};el.append(b)}}
};
document.querySelector('#close-modal').onclick=()=>UI.close();UI.modal.addEventListener('close',()=>!document.querySelector('main').inert&&UI.returnFocus?.focus());document.querySelector('#dialogue-next').onclick=()=>UI.next();

document.querySelector('#inventory-bag').onclick=()=>{if(!StoryPrompt.active&&!window.NameEntry?.active&&!window.Encounter?.active&&(GameState.mode==='explore'||GameState.inventory.length))UI.openInventory()};

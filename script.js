let store = JSON.parse(localStorage.getItem("APPDATA_V2")) || {
listeners:[],
templates:[],
dark:false
};

let currentIndex=null;
let listenerDeleteMode=false;
let sectionDeleteMode=false;

const colors=["#FFFFFF","#FF6B6B","#4D96FF","#6BCB77","#FFD93D","#C77DFF","#FF8E3C","#222"];

function save(){
localStorage.setItem("APPDATA_V2",JSON.stringify(store));
}

/* ダークモード */
function toggleDarkMode(){
store.dark=!store.dark;
save();
applyDarkMode();
}

function applyDarkMode(){
document.body.classList.toggle("dark",store.dark);
}
applyDarkMode();

/* リスナー */
function addListener(){
let name = prompt("名前を入力");
if(!name) return;

let listener = { name, icon: null, sections: [] };

let addIcon = confirm("アイコンを追加しますか？");

if(addIcon){

const input = document.getElementById("iconInput");

input.value = ""; // 前回選択をリセット

input.onchange = function(e){
const file = e.target.files[0];

if(!file){
/* 画像選択キャンセル時でも追加する */
store.listeners.push(listener);
save();
renderListeners();
return;
}

const reader = new FileReader();
reader.onload = function(){
listener.icon = reader.result;
store.listeners.push(listener);
save();
renderListeners();
};
reader.readAsDataURL(file);
};

input.click();

}else{

/* アイコン無しの場合は即追加 */
store.listeners.push(listener);
save();
renderListeners();

}
}

function renderListeners(){
  const list = document.getElementById("listenerList");
  list.innerHTML = "";

  store.listeners.forEach((l,i)=>{
    const btn = document.createElement("button");
    btn.className = "listenerBtn";
    btn.onclick = () => listenerDeleteMode ? btn.classList.toggle("selected") : openDetail(i);

    // ボタン内を横並び
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center"; // アイコンと名前+タグを垂直中央
    row.style.gap = "10px";

    // アイコン
    if(l.icon){
      const img = document.createElement("img");
      img.src = l.icon;
      img.width = 40;
      img.height = 40;
      img.style.borderRadius = "50%";
      row.appendChild(img);
    }

    // 名前とタグを縦並びにするコンテナ
    const info = document.createElement("div");
    info.style.display = "flex";
    info.style.flexDirection = "column"; // 名前の上にタグ
    info.style.alignItems = "flex-start";

    // 名前（太字）
    const nameSpan = document.createElement("span");
    nameSpan.textContent = l.name;
    nameSpan.style.fontWeight = "bold";
    info.appendChild(nameSpan);

    // タグ
    if(l.tags && l.tags.length > 0){
      const tagDiv = document.createElement("div");
      tagDiv.style.fontSize = "12px";
      tagDiv.style.wordBreak = "break-word";
      tagDiv.textContent = l.tags.map(t=>`#${t}`).join(" ");
      info.appendChild(tagDiv);
    }

    row.appendChild(info);
    btn.appendChild(row);
    list.appendChild(btn);
  });
}

function startListenerDeleteMode(){
listenerDeleteMode=true;
document.getElementById("listenerDeleteNotice").classList.remove("hidden");
}

function confirmListenerDelete(){
let buttons=[...document.querySelectorAll(".listenerBtn")];
store.listeners=store.listeners.filter((_,i)=>!buttons[i].classList.contains("selected"));
listenerDeleteMode=false;
document.getElementById("listenerDeleteNotice").classList.add("hidden");
save();renderListeners();
}

function cancelListenerDelete(){
listenerDeleteMode=false;
document.getElementById("listenerDeleteNotice").classList.add("hidden");
renderListeners();
}

function openDetail(i){
currentIndex=i;
document.getElementById("selectionScreen").classList.add("hidden");
document.getElementById("detailScreen").classList.remove("hidden");
renderProfile();
renderSections();
}

function goBack(){
document.getElementById("detailScreen").classList.add("hidden");
document.getElementById("selectionScreen").classList.remove("hidden");
renderListeners();
}

/* プロフィール */
function renderProfile(){
  let area = document.getElementById("profileArea");
  let l = store.listeners[currentIndex];
  area.innerHTML = "";

  // アイコン
  let img = null;
  if(l.icon){
    img = document.createElement("img");
    img.src = l.icon;
    img.width = 80;
    img.height = 80;
    img.style.borderRadius = "50%";
    img.onclick = changeIcon;
  } else {
    img = document.createElement("button");
    img.textContent = "アイコン追加";
    img.onclick = changeIcon;
  }

  // 名前
  let name = document.createElement("h2");
  name.textContent = l.name;
  name.onclick = () => {
    let newName = prompt("名前変更", l.name);
    if(newName){l.name=newName; save(); renderProfile(); renderListeners();}
  };

  // 並び替え：アイコン → 名前
  area.style.display = "flex";
  area.style.alignItems = "center";
  area.style.justifyContent = "flex-start"; // 左揃え
  area.style.gap = "10px"; // アイコンと名前の間隔

  area.appendChild(img);  // 左端にアイコン
  area.appendChild(name); // 右に名前
}

function changeIcon(){
document.getElementById("iconInput").onchange=(e)=>{
let reader=new FileReader();
reader.onload=()=>{
store.listeners[currentIndex].icon=reader.result;
save();renderProfile();renderListeners();
};
reader.readAsDataURL(e.target.files[0]);
};
document.getElementById("iconInput").click();
}

/* 項目 */
function addSection(){
let title=prompt("タイトル入力");
if(!title) return;
store.listeners[currentIndex].sections.push({title,color:colors[0],content:""});
save();renderSections();
}

function moveUp(i){
if(i===0) return;
let arr=store.listeners[currentIndex].sections;
[arr[i-1],arr[i]]=[arr[i],arr[i-1]];
save();renderSections();
}

function moveDown(i){
let arr=store.listeners[currentIndex].sections;
if(i===arr.length-1) return;
[arr[i+1],arr[i]]=[arr[i],arr[i+1]];
save();renderSections();
}

function renderSections(){
let container=document.getElementById("sections");
container.innerHTML="";
store.listeners[currentIndex].sections.forEach((s,i)=>{
let div=document.createElement("div");
div.className="section";
div.style.background=s.color;

div.innerHTML=`
<div style="display:flex;justify-content:space-between;align-items:center;">
<strong>${s.title}</strong>
<div>
<button onclick="moveUp(${i})">↑</button>
<button onclick="moveDown(${i})">↓</button>
<button onclick="editTitle(${i})">編集</button>
</div>
</div>
<textarea onchange="updateContent(${i},this.value)">${s.content}</textarea>
<div class="colorGrid">
${colors.map(c=>`<div class="colorTile" style="background:${c}" onclick="changeColor(${i},'${c}')"></div>`).join("")}
</div>
`;

if(sectionDeleteMode){
div.onclick=()=>div.classList.toggle("selected");
}

container.appendChild(div);
});
}

function editTitle(i){
let s=store.listeners[currentIndex].sections[i];
let newTitle=prompt("タイトル変更",s.title);
if(newTitle){s.title=newTitle;save();renderSections();}
}

function updateContent(i,val){
store.listeners[currentIndex].sections[i].content=val;
save();
}

function changeColor(i,color){
store.listeners[currentIndex].sections[i].color=color;
save();renderSections();
}

function startSectionDeleteMode(){
sectionDeleteMode=true;
document.getElementById("sectionDeleteNotice").classList.remove("hidden");
renderSections();
}

function confirmSectionDelete(){
let sections=[...document.querySelectorAll(".section")];
store.listeners[currentIndex].sections=
store.listeners[currentIndex].sections.filter((_,i)=>!sections[i].classList.contains("selected"));
sectionDeleteMode=false;
document.getElementById("sectionDeleteNotice").classList.add("hidden");
save();renderSections();
}

function cancelSectionDelete(){
sectionDeleteMode=false;
document.getElementById("sectionDeleteNotice").classList.add("hidden");
renderSections();
}

/* テンプレ */
function saveTemplate(){
let name=prompt("テンプレ名を入力");
if(!name) return;
let data=JSON.parse(JSON.stringify(store.listeners[currentIndex].sections));
store.templates.push({name,data});
save();
alert("保存しました");
}

function openTemplateModal(){
document.getElementById("templateModal").classList.remove("hidden");
renderTemplateList();
}

function closeTemplateModal(){
document.getElementById("templateModal").classList.add("hidden");
}

function renderTemplateList(){
let list=document.getElementById("templateList");
list.innerHTML="";
store.templates.forEach((t,i)=>{
let div=document.createElement("div");
div.innerHTML=`
<strong>${t.name}</strong>
<button onclick="applyTemplate(${i})">追加</button>
<button onclick="deleteTemplate(${i})">削除</button>
`;
list.appendChild(div);
});
}

function applyTemplate(i){
let copy=JSON.parse(JSON.stringify(store.templates[i].data));
store.listeners[currentIndex].sections.push(...copy);
save();renderSections();
}

function deleteTemplate(i){
if(!confirm("削除しますか？")) return;
store.templates.splice(i,1);
save();renderTemplateList();
}

function clearAllTemplates(){
if(!confirm("全削除しますか？")) return;
store.templates=[];
save();renderTemplateList();
}

renderListeners();
/* ===== バックアップ ===== */

function exportData(){
const dataStr = JSON.stringify(store,null,2);
const blob = new Blob([dataStr], {type:"application/json"});
const url = URL.createObjectURL(blob);

const a = document.createElement("a");
a.href = url;
a.download = "listener_backup.json";
a.click();

URL.revokeObjectURL(url);
}

/* ===== 復元 ===== */

function importData(){
if(!confirm("現在のデータは上書きされます。よろしいですか？")) return;

const input = document.getElementById("fileInput");

input.onchange = function(e){
const file = e.target.files[0];
if(!file) return;

const reader = new FileReader();
reader.onload = function(event){
try{
const parsed = JSON.parse(event.target.result);

/* ===== 正規化処理 ===== */

if(!parsed.listeners) parsed.listeners=[];
if(!parsed.templates) parsed.templates=[];
if(typeof parsed.dark !== "boolean") parsed.dark=false;

parsed.listeners = parsed.listeners.map(l=>({
name: l.name || "名称未設定",
icon: l.icon || null,
sections: Array.isArray(l.sections) ? l.sections.map(s=>({
title: s.title || "無題",
color: s.color || "#FF6B6B",
content: s.content || ""
})) : []
}));

parsed.templates = parsed.templates.map(t=>({
name: t.name || "テンプレ",
data: Array.isArray(t.data) ? t.data : []
}));

store = parsed;
save();
location.reload();

}catch{
alert("読み込みに失敗しました");
}
};

reader.readAsText(file);
};

input.click();
}
function filterListeners() {
  const keyword = document.getElementById("listenerSearch").value.toLowerCase();
  const list = document.getElementById("listenerList");
  list.innerHTML = "";

  store.listeners.forEach((l, i) => {
    if (!l.name.toLowerCase().includes(keyword)) return;

    let btn = document.createElement("button");
    btn.className = "listenerBtn";
    btn.onclick = () => listenerDeleteMode ? btn.classList.toggle("selected") : openDetail(i);

    if (l.icon) {
      let img = document.createElement("img");
      img.src = l.icon;
      img.width = 40;
      img.height = 40;
      img.style.borderRadius = "50%";
      btn.appendChild(img);
    }

    let span = document.createElement("span");
    span.textContent = l.name;
    btn.appendChild(span);

    list.appendChild(btn);
  });
}
/* ===== タグフィルタ ===== */
let selectedFilterTags = []; // モーダルで選択中のタグ

function openFilterModal() {
  selectedFilterTags = []; // リセット
  document.getElementById("filterModal").classList.remove("hidden");
  renderFilterTagList();
}

function closeFilterModal() {
  document.getElementById("filterModal").classList.add("hidden");
}

// 既存タグを集めてボタン化
function renderFilterTagList() {
  const listDiv = document.getElementById("filterTagList");
  listDiv.innerHTML = "";

  // 全リスナーのタグを一括取得（重複削除）
  const allTags = [...new Set(store.listeners.flatMap(l => l.tags || []))];

  allTags.forEach(tag => {
    const btn = document.createElement("button");
    btn.textContent = tag;
    btn.style.margin = "3px";
    btn.style.padding = "4px 8px";
    btn.style.borderRadius = "6px";
    btn.style.border = "1px solid #ccc";
    btn.style.cursor = "pointer";

    // 選択中は色を変える
    if (selectedFilterTags.includes(tag)) {
      btn.style.backgroundColor = "#4D96FF";
      btn.style.color = "white";
    }

    btn.onclick = () => {
      if (selectedFilterTags.includes(tag)) {
        selectedFilterTags = selectedFilterTags.filter(t => t !== tag);
      } else {
        selectedFilterTags.push(tag);
      }
      renderFilterTagList(); // 更新
    };

    listDiv.appendChild(btn);
  });

  if (allTags.length === 0) {
    listDiv.textContent = "タグはまだありません";
  }
}

// 選択したタグで絞り込み
function applyTagFilter() {
  document.getElementById("filterModal").classList.add("hidden");
  const list = document.getElementById("listenerList");
  list.innerHTML = "";

  store.listeners.forEach((l, i) => {
    if (!selectedFilterTags.every(tag => (l.tags || []).includes(tag))) return;

    let btn = document.createElement("button");
    btn.className = "listenerBtn";
    btn.onclick = () => listenerDeleteMode ? btn.classList.toggle("selected") : openDetail(i);

    if (l.icon) {
      let img = document.createElement("img");
      img.src = l.icon;
      img.width = 40;
      img.height = 40;
      img.style.borderRadius = "50%";
      btn.appendChild(img);
    }

    let span = document.createElement("span");
    span.textContent = l.name;
    btn.appendChild(span);

    // タグ表示
    if (l.tags && l.tags.length > 0) {
      const tagSpan = document.createElement("div");
      tagSpan.style.fontSize = "12px";
      tagSpan.style.marginTop = "2px";
      tagSpan.textContent = l.tags.map(t => `#${t}`).join(" ");
      btn.appendChild(tagSpan);
    }

    list.appendChild(btn);
  });
}

/* ===== タグ管理（リスナー詳細画面） ===== */

// タグ追加
function addTag() {
  const l = store.listeners[currentIndex];
  const tagName = prompt("タグ名を入力"); // ユーザー入力
  if (!tagName) return;

  if (!l.tags) l.tags = [];
  if (!l.tags.includes(tagName)) {
    l.tags.push(tagName);
    save();
    renderTags();
    renderListeners(); // リスナー選択画面でも更新
  }
}

// タグ削除（クリックで削除）
function removeTag(tagName) {
  const l = store.listeners[currentIndex];
  l.tags = (l.tags || []).filter(t => t !== tagName);
  save();
  renderTags();
  renderListeners(); // リスナー選択画面でも更新
}

// タグ表示
function renderTags() {
  const l = store.listeners[currentIndex];
  const listDiv = document.getElementById("tagList");
  listDiv.innerHTML = "";

  (l.tags || []).forEach(tag => {
    const btn = document.createElement("button");
    btn.textContent = `#${tag}`;
    btn.style.padding = "4px 8px";
    btn.style.borderRadius = "6px";
    btn.style.border = "1px solid #ccc";
    btn.style.cursor = "pointer";
    btn.onclick = () => removeTag(tag); // クリックで削除
    listDiv.appendChild(btn);
  });

  if (!l.tags || l.tags.length === 0) {
    listDiv.textContent = "タグはまだありません";
  }
}

// 詳細画面表示時にタグも描画
function renderProfile() {
  let area = document.getElementById("profileArea");
  let l = store.listeners[currentIndex];
  area.innerHTML = "";

  // アイコン
  let img = null;
  if(l.icon){
    img = document.createElement("img");
    img.src = l.icon;
    img.width = 80;
    img.height = 80;
    img.style.borderRadius = "50%";
    img.onclick = changeIcon;
  } else {
    img = document.createElement("button");
    img.textContent = "アイコン追加";
    img.onclick = changeIcon;
  }

  // 名前
  let name = document.createElement("h2");
  name.textContent = l.name;
  name.onclick = () => {
    let newName = prompt("名前変更", l.name);
    if(newName){l.name=newName; save(); renderProfile(); renderListeners();}
  };

  // 左端アイコン、右端名前
  area.style.display = "flex";
  area.style.alignItems = "center";
  area.style.justifyContent = "flex-start";
  area.style.gap = "10px";

  area.appendChild(img);
  area.appendChild(name);

  // タグも描画
  renderTags();
}
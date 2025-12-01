const currentEl = document.getElementById('current');
const historyEl = document.getElementById('history');
const historyListEl = document.getElementById('historyList');
const pad = document.getElementById('pad');
const ops = document.getElementById('ops');

let current = '';
let previous = '';
let operator = null;
let overwrite = false;
let historyItems = [];

function add(a,b){return a+b}
function subtract(a,b){return a-b}
function multiply(a,b){return a*b}
function divide(a,b){if(b===0) return 'Error'; return a/b}

function updateDisplay(){
  currentEl.textContent = current === '' ? '0' : current;
}

function pushHistory(label, value){
  const item = {label,value,ts: Date.now()};
  historyItems.unshift(item);
  renderHistoryList();
}

function renderHistoryList(){
  historyListEl.innerHTML = '';
  historyItems.slice(0,6).forEach(h=>{
    const d = document.createElement('div');
    d.className = 'history-item';
    d.textContent = `${h.label} = ${h.value}`;
    historyListEl.appendChild(d);
  });
}

function appendNumber(ch){
  if(overwrite){
    current = '';
    overwrite = false;
  }
  if(ch === '.' && current.includes('.')) return;
  if(ch === '.' && current === '') current = '0';
  current += ch;
  if(current.length > 18) current = current.slice(0,18);
  updateDisplay();
}

function chooseOp(op){
  if(current === '' && previous === '') return;
  if(previous !== '' && current !== ''){
    compute();
  }
  if(current !== ''){
    previous = current;
    current = '';
  }
  operator = op;
  historyEl.textContent = previous + ' ' + operator;
  overwrite = false;
}

function compute(){
  if(operator === null) return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  if(isNaN(a) || isNaN(b)) return;
  let result;
  switch(operator){
    case '+': result = add(a,b); break;
    case '-': result = subtract(a,b); break;
    case '×': result = multiply(a,b); break;
    case '÷': result = divide(a,b); break;
    default: return;
  }
  if(result === 'Error'){
    current = 'Error';
    previous = '';
    operator = null;
    overwrite = true;
    historyEl.textContent = '';
    updateDisplay();
    return;
  }
  const rounded = Math.round((result + Number.EPSILON) * 10000000000) / 10000000000;
  pushHistory(`${a} ${operator} ${b}`, rounded);
  current = String(rounded);
  previous = '';
  operator = null;
  overwrite = true;
  historyEl.textContent = '';
  updateDisplay();
}

function clearAll(){
  current = '';
  previous = '';
  operator = null;
  overwrite = false;
  historyEl.textContent = '';
  updateDisplay();
}

function backspace(){
  if(overwrite){
    current = '';
    overwrite = false;
    updateDisplay();
    return;
  }
  current = current.slice(0,-1);
  updateDisplay();
}

pad.addEventListener('click', e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const t = btn.textContent.trim();
  if(btn.classList.contains('num')){
    appendNumber(t);
  } else if(btn.classList.contains('equal')){
    compute();
  }
});

ops.addEventListener('click', e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const t = btn.textContent.trim();
  if(btn.classList.contains('op')){
    chooseOp(t);
  } else if(btn.id === 'ac'){
    clearAll();
  } else if(btn.id === 'bk'){
    backspace();
  }
});

document.addEventListener('keydown', e=>{
  if((e.key >= '0' && e.key <= '9') || e.key === '.'){
    appendNumber(e.key);
    e.preventDefault();
    return;
  }
  if(e.key === 'Backspace') { backspace(); e.preventDefault(); return; }
  if(e.key === 'Escape') { clearAll(); e.preventDefault(); return; }
  if(e.key === 'Enter' || e.key === '='){ compute(); e.preventDefault(); return; }
  if(e.key === '+' || e.key === '-' || e.key === '*'
     || e.key === '/'){
    const map = {'*':'×','/':'÷'};
    const op = map[e.key] || e.key;
    chooseOp(op);
    e.preventDefault();
  }
});

updateDisplay();
renderHistoryList();

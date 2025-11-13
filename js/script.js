document.addEventListener("DOMContentLoaded", () => {

  const swiper = new Swiper(".main-swiper", {
    slidesPerView: 1,
    centeredSlides: true,
    loop: false,
    spaceBetween: 40,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true
    }
  });

  let selected = null;
  let zCounter = 10;

  const editorPanel = document.getElementById("editorPanel");
  const noSelection = document.getElementById("noSelection");

  const txt = id => document.getElementById(id);

  const textContent = txt("textContent");
  const fontFamily   = txt("fontFamily");
  const fontSize     = txt("fontSize");
  const fontSizeVal  = txt("fontSizeVal");
  const lineHeight   = txt("lineHeight");
  const lineHeightVal= txt("lineHeightVal");
  const fontColor    = txt("fontColor");

  const deleteTextBtn = txt("deleteText");
  const bringFrontBtn = txt("bringFront");

  function makeDraggable(el){
    let startX, startY, origX, origY, dragging=false;

    el.style.touchAction = "none";

    el.addEventListener("pointerdown", e => {
      selectElement(el);
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;

      const rect  = el.getBoundingClientRect();
      const stage = el.parentElement.getBoundingClientRect();

      origX = rect.left - stage.left;
      origY = rect.top  - stage.top;

      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener("pointermove", e => {
      if(!dragging) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const stage = el.parentElement;
      const newX = origX + dx;
      const newY = origY + dy;

      el.style.left = (newX / stage.clientWidth * 100) + "%";
      el.style.top  = (newY / stage.clientHeight * 100) + "%";
    });

    el.addEventListener("pointerup", e => {
      dragging=false;
      el.releasePointerCapture(e.pointerId);
    });
  }

  
  function selectElement(el){
    if(selected) selected.classList.remove("selected");
    selected = el;
    el.classList.add("selected");

    noSelection.hidden = true;
    editorPanel.hidden = false;

    syncUI();
  }

  function clearSelection(){
    if(selected) selected.classList.remove("selected");
    selected = null;
    editorPanel.hidden = true;
    noSelection.hidden = false;
  }

  
  function syncUI(){
    if(!selected) return;

    textContent.value = selected.innerText;
    fontFamily.value  = selected.style.fontFamily.replace(/"/g,"") || "Cinzel";

    const fs = parseInt(window.getComputedStyle(selected).fontSize);
    fontSize.value = fs; fontSizeVal.innerText = fs;

    const lh = parseFloat(getComputedStyle(selected).lineHeight);
    lineHeight.value = Math.round(lh * 10);
    lineHeightVal.innerText = lh.toFixed(2);

    fontColor.value = rgbToHex(getComputedStyle(selected).color);
  }

  function rgbToHex(rgb){
    const m = rgb.match(/\d+/g);
    if(!m) return "#000000";
    return "#" + m.slice(0,3).map(x=>(+x).toString(16).padStart(2,"0")).join("");
  }

  
  textContent.addEventListener("input", () => {
    if(selected) selected.innerText = textContent.value;
  });

  fontFamily.addEventListener("change", () => {
    if(selected) selected.style.fontFamily = fontFamily.value;
  });

  fontSize.addEventListener("input", () => {
    if(!selected) return;
    const v = fontSize.value;
    fontSizeVal.innerText = v;
    selected.style.fontSize = v+"px";
  });

  lineHeight.addEventListener("input", () => {
    if(!selected) return;
    const v = lineHeight.value / 10;
    lineHeightVal.innerText = v.toFixed(2);
    selected.style.lineHeight = v;
  });

  fontColor.addEventListener("input", () => {
    if(selected) selected.style.color = fontColor.value;
  });

  document.querySelectorAll(".alignBtns button").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      if(selected) selected.style.textAlign = btn.dataset.align;
    });
  });

  
  document.getElementById("addTextBtn").addEventListener("click", () => {
    const stage = document.querySelector(".swiper-slide-active .stage");

    const el = document.createElement("div");
    el.className = "text-block draggable";
    el.style.left = "40%";
    el.style.top  = "35%";
    el.style.fontSize = "26px";
    el.style.fontFamily = "Cinzel";
    el.style.color = "#3b2a1a";
    el.innerText = "New Text";

    stage.appendChild(el);
    el.style.zIndex = ++zCounter;

    makeDraggable(el);
    selectElement(el);
  });


  deleteTextBtn.addEventListener("click", ()=>{
    if(selected){
      selected.remove();
      clearSelection();
    }
  });

  
  bringFrontBtn.addEventListener("click", ()=>{
    if(selected){
      selected.style.zIndex = ++zCounter;
    }
  });

  
  document.getElementById("resetPositions").addEventListener("click", ()=>{
    document.querySelectorAll(".text-block").forEach(tb=>tb.remove());
    clearSelection();
  });

  
  document.querySelectorAll(".text-block").forEach(el=>{
    el.addEventListener("click", e => {
      e.stopPropagation();
      selectElement(el);
    });
    makeDraggable(el);
  });

  
  document.querySelectorAll(".stage").forEach(stage=>{
    stage.addEventListener("click", e=>{
      if(e.target === stage) clearSelection();
    });
  });

  swiper.on("slideChange", clearSelection);
});

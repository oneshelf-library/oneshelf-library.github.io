(function(){
  var C=window.ONESHELF_CONFIG||{},root=document.documentElement;
  function safe(f){try{return f()}catch(e){return null}}
  function track(n,p){safe(function(){if(typeof window.ONESHELF_TRACK==="function")window.ONESHELF_TRACK(n,p||{})})}
  root.setAttribute("data-mode",C.LITE_MODE||"prelaunch");
  document.querySelectorAll("[data-ver]").forEach(function(e){e.textContent=C.LITE_VERSION||""});
  document.querySelectorAll("[data-contact]").forEach(function(e){e.textContent=C.CONTACT_EMAIL||""});
  document.querySelectorAll("[data-link]").forEach(function(a){var u=C[a.dataset.link];if(u){a.href=u}else{a.removeAttribute("href");a.style.opacity=.5;a.title="Chưa có / Not available yet"}});
  var p=new URLSearchParams(location.search),keys=["utm_source","utm_medium","utm_campaign","utm_content"],utm={};
  keys.forEach(function(k){var v=p.get(k);if(v)utm[k]=v});
  if(Object.keys(utm).length)safe(function(){sessionStorage.setItem("os_utm",JSON.stringify(utm))});
  var su=safe(function(){return JSON.parse(sessionStorage.getItem("os_utm")||"{}")})||{};
  function setLang(l){root.setAttribute("data-lang",l);root.lang=l;
    document.querySelectorAll(".lang button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.set===l)});
    var f=document.getElementById("f_lang");if(f)f.value=l;safe(function(){localStorage.setItem("os_lang",l)})}
  var saved=safe(function(){return localStorage.getItem("os_lang")});
  var def=(su.utm_source==="linkedin")?"en":((navigator.language||"vi").toLowerCase().indexOf("vi")===0?"vi":"en");
  setLang(saved||def);
  document.querySelectorAll(".lang button").forEach(function(b){b.addEventListener("click",function(){setLang(b.dataset.set);track("lang_toggle",{lang:b.dataset.set})})});
  track("page_view",{page:location.pathname,utm:su});
  document.querySelectorAll("[data-track]").forEach(function(a){a.addEventListener("click",function(){track(a.dataset.track)})});
  document.querySelectorAll("details").forEach(function(d){d.addEventListener("toggle",function(){if(d.open)track("faq_open",{q:d.querySelector("summary").textContent.trim().slice(0,60)})})});
  var seen={};window.addEventListener("scroll",function(){var r=(scrollY+innerHeight)/document.body.scrollHeight;[.5,.9].forEach(function(t){if(r>=t&&!seen[t]){seen[t]=1;track("scroll_"+t*100)}})},{passive:true});

  var f=document.getElementById("lite-form");if(!f)return;
  keys.forEach(function(k){var el=f.querySelector('[name="'+k+'"]');if(el&&su[k])el.value=su[k]});
  var started=false,msg=document.getElementById("msg");
  f.addEventListener("focusin",function(){if(!started){started=true;track("form_start")}});
  var M={
    email:{vi:"Nhập email hợp lệ.",en:"Enter a valid email."},
    email2:{vi:"Hai ô email chưa giống nhau.",en:"The two email fields don't match."},
    full_name:{vi:"Nhập họ tên (ít nhất 2 ký tự).",en:"Enter your full name (2+ characters)."},
    org:{vi:"Nhập tên trường hoặc thư viện.",en:"Enter your school or library name."},
    role:{vi:"Chọn vai trò.",en:"Choose a role."},
    country:{vi:"Chọn quốc gia.",en:"Choose a country."},
    consent:{vi:"Cần xác nhận để nhận file.",en:"Confirmation is required to receive the file."}
  };
  function lang(){return root.getAttribute("data-lang")==="en"?"en":"vi"}
  function setErr(n,on){var e=document.getElementById("e_"+n);if(e)e.textContent=on?M[n][lang()]:""}
  function validate(){
    var v=function(n){return (f.elements[n]&&f.elements[n].value||"").trim()},ok=true,first=null;
    var bad={};
    bad.email=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"));
    bad.email2=!bad.email&&v("email").toLowerCase()!==v("email2").toLowerCase();
    bad.full_name=v("full_name").length<2;bad.org=v("org").length<2;bad.role=!v("role");bad.country=!v("country");
    bad.consent=!f.elements.consent.checked;
    Object.keys(bad).forEach(function(n){setErr(n,bad[n]);if(bad[n]){ok=false;if(!first)first=f.elements[n]}});
    if(first)first.focus();return ok}
  f.addEventListener("submit",function(e){
    e.preventDefault();track("form_submit_attempt");
    if(f.elements.website.value)return;
    if(!validate()){track("form_error");msg.textContent="";return}
    var data=Object.fromEntries(new FormData(f));delete data.email2;delete data.website;
    data.consent=true;data.updates=!!f.elements.updates.checked;data.mode=C.LITE_MODE;data.version=C.LITE_VERSION;data.consent_text_version="v1-2026-11-27";data.submitted_at=new Date().toISOString();
    var ep=C.FORM_ENDPOINT;
    if(!ep){msg.textContent=lang()==="vi"?"Bản xem trước: form chưa được kết nối, chưa lưu thông tin nào.":"Preview: the form is not connected yet; nothing was saved.";track("form_preview_submit");return}
    msg.textContent=lang()==="vi"?"Đang gửi…":"Sending…";
    fetch(ep,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw 0;track("form_submit");location.href="cam-on.html?m="+encodeURIComponent(C.LITE_MODE)})
      .catch(function(){msg.textContent=lang()==="vi"?"Có lỗi, vui lòng thử lại sau hoặc liên hệ "+C.CONTACT_EMAIL+".":"Something went wrong. Please try again or contact "+C.CONTACT_EMAIL+"."});
  });
})();

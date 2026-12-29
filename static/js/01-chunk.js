try{if(location.protocol==="http:"&&location.hostname&&!/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\d+\.\d+\.\d+\.\d+)$/.test(location.hostname)){location.replace("https://"+location.href.slice(7));}}catch(e){}
try{if(localStorage.getItem("ku_explicit_logout_v1")!=="1"){var _kp=JSON.parse(localStorage.getItem("khatu_universal_profile_v1")||"null");if(_kp&&(_kp.authMode==="google"||_kp.authMode==="guest"||_kp.authMode==="skipped")){document.documentElement.classList.add("ku-has-session");}}}catch(e){}
try{if(localStorage.getItem("ku_site_theme_v1")!=="bright"){document.documentElement.classList.add("ku-dark-mode");}}catch(e){document.documentElement.classList.add("ku-dark-mode");}


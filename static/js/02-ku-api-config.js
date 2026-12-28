/* Central Backend URL Helper (same-origin on Python/Node server, or Render URL on static hosts) */
  (function(){
    window.KU_DEFAULT_RENDER_API = "https://khatu-universal-new-website-launches.onrender.com";
    window.kuEscapeHtml = function(val){
      return String(val == null ? "" : val)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    };
    function isSameOriginHost(){
      const h = (window.location.hostname || "").toLowerCase();
      return (
        h === "localhost" ||
        h === "127.0.0.1" ||
        h.endsWith(".onrender.com")
      );
    }
    window.kuGetApiBase = function(){
      try{
        const saved = (localStorage.getItem("ku_api_base_url") || "").trim().replace(/\/+$/, "");
        if(saved && (/^https:\/\//i.test(saved) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(saved))){
          return saved;
        }
      }catch(_){}
      if(isSameOriginHost() && /^https?:$/i.test(window.location.protocol)) return "";
      return (window.KU_DEFAULT_RENDER_API || "").trim().replace(/\/+$/, "");
    };
    window.kuApiUrl = function(path){
      const base = window.kuGetApiBase();
      if(!path) return base;
      if(/^https?:\/\//i.test(path)) return path;
      return base + (path.startsWith("/") ? path : "/" + path);
    };
  })();

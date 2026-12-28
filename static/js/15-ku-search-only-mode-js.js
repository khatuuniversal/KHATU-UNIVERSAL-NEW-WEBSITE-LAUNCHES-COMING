(function(){
  document.addEventListener("DOMContentLoaded", ()=>{
    const page = document.getElementById("page-search");
    const form = document.getElementById("khatu-search-form");
    const inp  = document.getElementById("khatu-search-input");
    if(!page || !form || !inp) return;

    function sync(){
      const hasVal = inp.value.trim().length > 0;
      if(!hasVal) page.classList.remove("kus-has-query");
    }

    form.addEventListener("submit", ()=>{
      if(inp.value.trim().length > 0){
        page.classList.add("kus-has-query");
      } else {
        page.classList.remove("kus-has-query");
      }
    });
    inp.addEventListener("input", sync);
    inp.addEventListener("search", sync);
    // Start clean with nothing shown except Logo + Search Bar
    page.classList.remove("kus-has-query");
  });
})();

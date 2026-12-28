/* Botón "Descargar respaldo" para la calculadora publicada por fuera del tablero.
   Va al final del <script> de la calculadora (usa $, state y KEY). Solo lee: no cambia ningún dato.
   El archivo que descarga se abre en el tablero con Calculadora › Traer mis productos. */
(function(){
  var ref=$("iaAll"); if(!ref)return;
  var b=document.createElement("button"); b.type="button"; b.className="b"; b.id="respaldo"; b.textContent="💾 Descargar respaldo de mis productos";
  ref.parentNode.appendChild(b);
  b.addEventListener("click",function(){
    var datos; try{datos=JSON.parse(localStorage.getItem(KEY));}catch(e){}
    var t=JSON.stringify({tipo:"respaldo-calculadora",version:1,fecha:new Date().toISOString(),datos:datos||state});
    var a=document.createElement("a"), u=URL.createObjectURL(new Blob([t],{type:"application/json"}));
    a.href=u; a.download="respaldo-calculadora-"+new Date().toISOString().slice(0,10)+".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(u);},5000);
    function fin(r){$("iaMsg").innerHTML="<span class='iaok'>Respaldo descargado"+(r?" y copiado":"")+". Sus productos siguen aquí, no se borró nada.</span>";}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){fin(true);},function(){fin(false);});else fin(false);
  });
})();

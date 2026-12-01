const click=new Audio("audio/sound/click.mp3");
const select=new Audio("audio/sound/select.mp3");

const displayBox=document.getElementById("typing-display")
const cursor=document.getElementById("cursorMove")

function soundClick(){
cloneClick=click.cloneNode();
cloneClick.volume=0.1;
cloneClick.play();
}
function soundSelect(){
cloneSelect=select.cloneNode();
cloneSelect.volume=0.06;
cloneSelect.play();
}

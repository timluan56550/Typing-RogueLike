let round=0;
let currentTarget=null;
let streak=0
let maxStreak=0
let backspaceCount=0;




function wait(time){
    return new Promise(
        done=>setTimeout(done, time)
    )
}

class coinStuff{
constructor(){
    this.coins=0;
    this.queue=[]
    this.isProcess=false;
    this.countDisplay=document.getElementById("coin-count")
    this.popupStack=document.getElementById("coin-popup-stack")
    this.updateUI()
}

    updateUI(){
        this.countDisplay.innerText=this.coins;
    }
    calcWordCoins(streak){
        if (streak<5) return 0;
        if (streak<15) return 1;
        if (streak<25){
            return (streak-15)%3===2 ?2:1
        }
        if(streak<50){
            return (streak-25)%3===0?1:2
        }
    }
    queueCoins(amount){
        if(amount<=0) return;
        const popup=document.createElement("div")
        popup.className="coin-stack-popup"
        popup.innerHTML=`<span class="stack-number">+${amount}</span>
    <span class="mini-coin"></span>`
    this.popupStack.appendChild(popup)
    this.queue.push({
        remaining: amount, popup
    })
    this.processQueue();
    }
    async processQueue(){
        if(this.isProcess) return;
        this.isProcess=true;


        while(this.queue.length>0){
            const current=this.queue[0]
            const number=current.popup.querySelector(".stack-number")
            let tickCount=0;

            while(current.remaining>0){
                const delay=Math.max(45,Math.round(800*Math.pow(0.70, tickCount)))

                await wait(delay)
                tickCount++
                current.remaining--
                this.coins++;
                this.updateUI()
                number.innerText="+"+current.remaining;
                this.countDisplay.classList.remove("coin-tick")
                void this.countDisplay.offsetHeight
                this.countDisplay.classList.add("coin-tick")
            }

        current.popup.classList.add("removing");
        await wait(400)
        //remove and move onto the next
        current.popup.remove()
        this.queue.shift()
        }
    this.isProcess=false

    }
}



class healthStuff{
    constructor(maxHP=100, tick=6000){
        this.hp=maxHP
        this.maxHP=maxHP
        this.tick=tick

        this.isRunning=false;
        this.lastFrame=null;
        this.elapsedTicks=0;
this.popupTimeout=null;

        this.baseTickDamage=1;
        this.baseMistypeDamage=2;
        this.tickDamage=1
        this.mistypeDamage=2;

        this.hpDisplay=document.getElementById("health-stuff")
        this.hpFillDisplay=document.getElementById("hp-fill")
        this.hpCountDisplay=document.getElementById("hp-count")
        this.damageProgressDisplay=document.getElementById("damage-progress")
        this.damageCountDisplay=document.getElementById("damage-count")
    
        this.loop=this.loop.bind(this);
        this.updateUI()
    }
    updateUI(){
        const percent=(this.hp/this.maxHP)*100;
        this.hpFillDisplay.style.width=percent+"%"
        this.hpCountDisplay.innerText=this.hp+" / "+this.maxHP
    }
    takeDamage(amount){
        this.hp=Math.max(0,this.hp-amount)
        this.updateUI()
        
        this.damageCountDisplay.innerText="-"+amount;
        this.damageCountDisplay.classList.remove("damage-popup")
        this.hpDisplay.classList.remove("hp-hit")
        void this.hpDisplay.offsetHeight
        void this.damageCountDisplay.offsetHeight;
        this.damageCountDisplay.classList.add('damage-popup')
        this.hpDisplay.classList.add("hp-hit")

        
        this.popupTimeout=setTimeout(() => {
           this.damageCountDisplay.innerText=""
           this.damageCountDisplay.classList.remove("damage-popup") 
        }, 900);
        

    }
    heal(amount){
        this.hp=Math.min(this.maxHP,this.hp+amount);
        this.updateUI()
    }
    configRound(round){
        const scale=Math.floor((Math.max(1, round)-1)/2)

        this.tickDamage= this.baseTickDamage+scale;
        this.mistypeDamage= this.baseMistypeDamage+scale*2
    }
    loop(time){
        if(!this.isRunning)return;
        if(!this.lastFrame){
            this.lastFrame=time
        }
        const difference = time-this.lastFrame;
        this.lastFrame=time;
        this.elapsedTicks+=difference

        if(this.elapsedTicks>=this.tick){
            this.elapsedTicks%=this.tick;
            this.takeDamage(this.tickDamage)
        }
        const progress=this.elapsedTicks/this.tick;
        this.damageProgressDisplay.style.strokeDashoffset=100-(progress*100)
requestAnimationFrame(this.loop)
    }
    start(){
        if(this.isRunning)return;
        this.lastFrame=null;
        this.isRunning=true;
requestAnimationFrame(this.loop)

    }
    pause(){
        this.isRunning=false
        this.lastFrame=null;
    }
    resetTimer(){
        this.elapsedTicks=0
        this.lastFrame=null;
        this.damageProgressDisplay.style.strokeDashoffset=100;
    }
}

class endRoundStats{
    constructor(errors, accuracy, wpm, maxStreak, backspaces){
        this.errors=errors;
        this.accuracy=accuracy;
        this.wpm=wpm;
        this.maxStreak=maxStreak;
        this.backspaceCount=backspaces;
    }
    isFlawless(){
        return (this.accuracy===100&&this.backspaceCount===0)
    }
    isPerfected(){
        return (this.accuracy===100 && this.backspaceCount!==0)
    }
    isFlow(){
        return this.accuracy>60&&this.accuracy<=100&&this.backspaceCount===0
    }
    // isHighStreak(){
    //     return this.maxStreak>=wordCount/1.5
    // }
    getWpmTier(){
        if (this.wpm>=100){
            return "WPM: "+this.wpm
        }
        else if (this.wpm>=75){
            return "WPM: "+this.wpm
        }
        else if (this.wpm>=60){
            return "WPM: "+this.wpm
        }
        else if (this.wpm>=40){
            return "WPM: "+this.wpm
        }
        else if (this.wpm>=20){
            return "WPM: "+this.wpm
        }
        else{
            return "WPM: "+this.wpm
        }
    }
}


async function endRound(stats) {
    playerHealth.pause()
    playerHealth.resetTimer()
    const popupStack =document.getElementById("popup-stack")
    popupStack.innerHTML=""
    const earnedStats=[]
    const wpmTier=stats.getWpmTier()

    if(stats.isFlawless()){
        earnedStats.push({
            text: "Flawless! (100% Accuracy, 0 Backspaces)",
            color: "#FBBF24"
            //#D97706
        })
    }else if(stats.isPerfected()){
        earnedStats.push({
            text: "Perfected! (100% Accuracy)",
            color: "#CBD5E1"
            //#64748B
        })
    }else if(stats.isFlow()){
        earnedStats.push({
            text: "Pure Flow! (0 Backspaces)",
            color: "#22D3EE"
            //#0891B2
        })
    }else{
        earnedStats.push({
            text: "Accuracy: "+stats.accuracy+"%",
            color: "#4ADE80"
            //#16A34A
        })
    }
    //  if (stats.isHighStreak()){}
        earnedStats.push({
            text:`Highest Streak: ${stats.maxStreak} words`,
            color: "#D97706"
        })
    
    earnedStats.push(
        {
            text: wpmTier,
            color: "#64748B"

        }
    )

    earnedStats.push({
        text: "Phrase complete!",
        color: "#16A34A"
    })

    await wait(500)
    let skip=false;
    const isSkip=(e)=>{
        if(e.code==="Space"){
            skip=true;
        }
    }

    window.addEventListener("keydown", isSkip);
    for(let x=0; x<earnedStats.length; x++){
        if (skip) break;
        const item=earnedStats[x]

        console.log(item.text)

        const popup=document.createElement("div")
        popup.className="stacked-popup";
        popup.style.color= item.color;
        popup.innerText=item.text
        popupStack.appendChild(popup)
    

    for (let x=0; x<1000; x+=50){
        if(skip) break;
        await wait(50)
    }
}
    if(skip){
        popupStack.innerHTML=""
        earnedStats.forEach(item => {
            const popup=document.createElement("div")
            popup.className="stacked-popup";
            popup.style.color= item.color;
            popup.innerText=item.text
            popupStack.appendChild(popup)
        });
    }

    window.removeEventListener("keydown", isSkip)
    await waitSpaceBar();

    popupStack.innerHTML="";
    backspaceCount=0
    streak=0
    maxStreak=0
    updateStreakUI()

    spawnNewPhrase()
}
function waitSpaceBar(){
    return new Promise((done)=>{
        const space=(e)=>{
        if (e.code==="Space"){
            window.removeEventListener("keydown", space)
            done()
        }
        }
        window.addEventListener("keydown", space)
    })
}



//INCORRECT
function onWordCompleteWithErrors(){
    streak=0;
    playerHealth.takeDamage(playerHealth.mistypeDamage)
    updateStreakUI()

}
//CORRECT
function onWordCompleteWithoutErrors(){
    streak++;
    if(streak>maxStreak){
    maxStreak=streak}
    const earned=playerCoins.calcWordCoins(streak)
    playerCoins.queueCoins(earned)
    updateStreakUI()

}

function calcAccuracy(length,errors){
    const accuracy=Math.floor(((length-errors)/length)*100)
    return accuracy;
}

function calcWPM(length, gameStartTime, errors){
    const duration=(performance.now()-gameStartTime)/60000;
    if (duration===0){        return {rawWPM: 0, netWPM: 0, accuracy: 100};
    }
    const rawWPM=Math.floor((length/5)/duration);
    const netWPM=Math.floor(Math.max(0,(length-errors)/5)/duration)
    const accuracy=calcAccuracy(length,errors)

    return {rawWPM, netWPM, accuracy}
}
function updateStreakUI(){
    const container=document.getElementById("streak-stuff")
    const countDisplay=document.getElementById("streak-count")
    countDisplay.innerText=streak;
    container.classList.remove("flame-1", "flame-2", "flame-3")
    if(streak>0){
        countDisplay.classList.remove("change");
        //makes it reset
        void countDisplay.offsetHeight; 
        countDisplay.classList.add("change")
    }
    if(streak>=25){
        container.classList.add("flame-3")
    } else if (streak>=15){
        container.classList.add("flame-2")
    } else if (streak>=5){
        container.classList.add("flame-1")
    }
}
function updateRoundUI(){
    const countDisplay=document.getElementById("round-count");
    countDisplay.innerText=round;

}
const playerHealth=new healthStuff(100, 6000)
const playerCoins=new coinStuff()

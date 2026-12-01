let round=0;
let currentTarget=null;
let streak=0


function evaluateRound({rawWPM, accuracy}){
   round++    
}

function onWordCompleteWithErrors(){
    streak=0;
}
function onWordCompleteWithoutErrors(){
    streak++;
}

function calcAccuracy(length,errors){
    const accuracy=Math.floor(((length-errors)/length)*100)
    console.log(accuracy)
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


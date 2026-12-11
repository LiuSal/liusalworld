gdjs._481_95StartScreenCode = {};
gdjs._481_95StartScreenCode.localVariables = [];
gdjs._481_95StartScreenCode.idToCallbackMap = new Map();
gdjs._481_95StartScreenCode.GDNewSpriteObjects1= [];
gdjs._481_95StartScreenCode.GDNewSpriteObjects2= [];
gdjs._481_95StartScreenCode.GDstartbtnObjects1= [];
gdjs._481_95StartScreenCode.GDstartbtnObjects2= [];


gdjs._481_95StartScreenCode.mapOfGDgdjs_9546_9595481_959595StartScreenCode_9546GDstartbtnObjects1Objects = Hashtable.newFrom({"startbtn": gdjs._481_95StartScreenCode.GDstartbtnObjects1});
gdjs._481_95StartScreenCode.eventsList0 = function(runtimeScene) {

{

gdjs.copyArray(runtimeScene.getObjects("startbtn"), gdjs._481_95StartScreenCode.GDstartbtnObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._481_95StartScreenCode.mapOfGDgdjs_9546_9595481_959595StartScreenCode_9546GDstartbtnObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playMusic(runtimeScene, "kiravale-hip-hop-music-593670.mp3", true, 50, 1);
}
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "02_RV_PopUpShop", false);
}
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


};

gdjs._481_95StartScreenCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs._481_95StartScreenCode.GDNewSpriteObjects1.length = 0;
gdjs._481_95StartScreenCode.GDNewSpriteObjects2.length = 0;
gdjs._481_95StartScreenCode.GDstartbtnObjects1.length = 0;
gdjs._481_95StartScreenCode.GDstartbtnObjects2.length = 0;

gdjs._481_95StartScreenCode.eventsList0(runtimeScene);
gdjs._481_95StartScreenCode.GDNewSpriteObjects1.length = 0;
gdjs._481_95StartScreenCode.GDNewSpriteObjects2.length = 0;
gdjs._481_95StartScreenCode.GDstartbtnObjects1.length = 0;
gdjs._481_95StartScreenCode.GDstartbtnObjects2.length = 0;


return;

}

gdjs['_481_95StartScreenCode'] = gdjs._481_95StartScreenCode;

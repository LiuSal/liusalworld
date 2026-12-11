gdjs._485_95Crib_95TopHoldersCode = {};
gdjs._485_95Crib_95TopHoldersCode.localVariables = [];
gdjs._485_95Crib_95TopHoldersCode.idToCallbackMap = new Map();
gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects1= [];
gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects2= [];
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects1= [];
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects2= [];


gdjs._485_95Crib_95TopHoldersCode.eventsList0 = function(runtimeScene) {

{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.getCursorY(runtimeScene, "", 0) > 1120;
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
if (isConditionTrue_0) {
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "04_AlienChillLounge", false);
}
}

}


};

gdjs._485_95Crib_95TopHoldersCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects1.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects2.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects2.length = 0;

gdjs._485_95Crib_95TopHoldersCode.eventsList0(runtimeScene);
gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects1.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDNewSpriteObjects2.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._485_95Crib_95TopHoldersCode.GDSecret_9595DoorObjects2.length = 0;


return;

}

gdjs['_485_95Crib_95TopHoldersCode'] = gdjs._485_95Crib_95TopHoldersCode;

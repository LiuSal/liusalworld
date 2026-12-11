gdjs._483_95HydroponicGrowLabCode = {};
gdjs._483_95HydroponicGrowLabCode.localVariables = [];
gdjs._483_95HydroponicGrowLabCode.idToCallbackMap = new Map();
gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects1= [];
gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects2= [];
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1= [];
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects2= [];
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1= [];
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects2= [];


gdjs._483_95HydroponicGrowLabCode.mapOfGDgdjs_9546_9595483_959595HydroponicGrowLabCode_9546GDGrowPlantObjects1Objects = Hashtable.newFrom({"GrowPlant": gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1});
gdjs._483_95HydroponicGrowLabCode.mapOfGDgdjs_9546_9595483_959595HydroponicGrowLabCode_9546GDSecret_95959595DoorObjects1Objects = Hashtable.newFrom({"Secret_Door": gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1});
gdjs._483_95HydroponicGrowLabCode.asyncCallback10335580 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs._483_95HydroponicGrowLabCode.localVariables);
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "04_AlienChillLounge", false);
}
gdjs._483_95HydroponicGrowLabCode.localVariables.length = 0;
}
gdjs._483_95HydroponicGrowLabCode.idToCallbackMap.set(10335580, gdjs._483_95HydroponicGrowLabCode.asyncCallback10335580);
gdjs._483_95HydroponicGrowLabCode.eventsList0 = function(runtimeScene) {

{


{
{
const asyncObjectsList = new gdjs.LongLivedObjectsList();
asyncObjectsList.backupLocalVariablesContainers(gdjs._483_95HydroponicGrowLabCode.localVariables);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtTools.runtimeScene.wait(0.7), (runtimeScene) => (gdjs._483_95HydroponicGrowLabCode.asyncCallback10335580(runtimeScene, asyncObjectsList)), 10335580, asyncObjectsList);
}
}

}


};gdjs._483_95HydroponicGrowLabCode.eventsList1 = function(runtimeScene) {

{

gdjs.copyArray(runtimeScene.getObjects("GrowPlant"), gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._483_95HydroponicGrowLabCode.mapOfGDgdjs_9546_9595483_959595HydroponicGrowLabCode_9546GDGrowPlantObjects1Objects, runtimeScene, true, false);
}
if (isConditionTrue_0) {
/* Reuse gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1 */
{for(var i = 0, len = gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1.length ;i < len;++i) {
    gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getBehavior("Animation").setAnimationIndex(gdjs.evtTools.common.mod((gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getAnimation()) + 1, 8));
}
}
{for(var i = 0, len = gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1.length ;i < len;++i) {
    gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getBehavior("Resizable").setWidth(110 + ((gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getAnimation()) * 32));
}
}
{for(var i = 0, len = gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1.length ;i < len;++i) {
    gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getBehavior("Resizable").setHeight(110 + ((gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1[i].getAnimation()) * 32));
}
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("Secret_Door"), gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._483_95HydroponicGrowLabCode.mapOfGDgdjs_9546_9595483_959595HydroponicGrowLabCode_9546GDSecret_95959595DoorObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
if (isConditionTrue_0) {
/* Reuse gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1 */
{for(var i = 0, len = gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1[i].getBehavior("Opacity").setOpacity(255);
}
}
{for(var i = 0, len = gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1[i].addForce(300, 0, 1);
}
}

{ //Subevents
gdjs._483_95HydroponicGrowLabCode.eventsList0(runtimeScene);} //End of subevents
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.getCursorY(runtimeScene, "", 0) > 1120;
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
if (isConditionTrue_0) {
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "02_RV_PopUpShop", false);
}
}

}


};

gdjs._483_95HydroponicGrowLabCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects2.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects2.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects2.length = 0;

gdjs._483_95HydroponicGrowLabCode.eventsList1(runtimeScene);
gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDNewSpriteObjects2.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDGrowPlantObjects2.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._483_95HydroponicGrowLabCode.GDSecret_9595DoorObjects2.length = 0;


return;

}

gdjs['_483_95HydroponicGrowLabCode'] = gdjs._483_95HydroponicGrowLabCode;

gdjs._484_95AlienChillLoungeCode = {};
gdjs._484_95AlienChillLoungeCode.localVariables = [];
gdjs._484_95AlienChillLoungeCode.idToCallbackMap = new Map();
gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects1= [];
gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects2= [];
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1= [];
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects2= [];


gdjs._484_95AlienChillLoungeCode.mapOfGDgdjs_9546_9595484_959595AlienChillLoungeCode_9546GDSecret_95959595DoorObjects1Objects = Hashtable.newFrom({"Secret_Door": gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1});
gdjs._484_95AlienChillLoungeCode.asyncCallback10357724 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs._484_95AlienChillLoungeCode.localVariables);
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "05_Crib_TopHolders", false);
}
gdjs._484_95AlienChillLoungeCode.localVariables.length = 0;
}
gdjs._484_95AlienChillLoungeCode.idToCallbackMap.set(10357724, gdjs._484_95AlienChillLoungeCode.asyncCallback10357724);
gdjs._484_95AlienChillLoungeCode.eventsList0 = function(runtimeScene) {

{


{
{
const asyncObjectsList = new gdjs.LongLivedObjectsList();
asyncObjectsList.backupLocalVariablesContainers(gdjs._484_95AlienChillLoungeCode.localVariables);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtTools.runtimeScene.wait(0.35), (runtimeScene) => (gdjs._484_95AlienChillLoungeCode.asyncCallback10357724(runtimeScene, asyncObjectsList)), 10357724, asyncObjectsList);
}
}

}


};gdjs._484_95AlienChillLoungeCode.asyncCallback10358988 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs._484_95AlienChillLoungeCode.localVariables);
gdjs._484_95AlienChillLoungeCode.localVariables.length = 0;
}
gdjs._484_95AlienChillLoungeCode.idToCallbackMap.set(10358988, gdjs._484_95AlienChillLoungeCode.asyncCallback10358988);
gdjs._484_95AlienChillLoungeCode.eventsList1 = function(runtimeScene) {

{


{
{
const asyncObjectsList = new gdjs.LongLivedObjectsList();
asyncObjectsList.backupLocalVariablesContainers(gdjs._484_95AlienChillLoungeCode.localVariables);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtTools.runtimeScene.wait(0.2), (runtimeScene) => (gdjs._484_95AlienChillLoungeCode.asyncCallback10358988(runtimeScene, asyncObjectsList)), 10358988, asyncObjectsList);
}
}

}


};gdjs._484_95AlienChillLoungeCode.eventsList2 = function(runtimeScene) {

{

gdjs.copyArray(runtimeScene.getObjects("Secret_Door"), gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._484_95AlienChillLoungeCode.mapOfGDgdjs_9546_9595484_959595AlienChillLoungeCode_9546GDSecret_95959595DoorObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
if (isConditionTrue_0) {
/* Reuse gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1 */
{for(var i = 0, len = gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1[i].getBehavior("Opacity").setOpacity(255);
}
}
{for(var i = 0, len = gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1[i].addForce(-145, 0, 1);
}
}

{ //Subevents
gdjs._484_95AlienChillLoungeCode.eventsList0(runtimeScene);} //End of subevents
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
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "03_HydroponicGrowLab", false);
}

{ //Subevents
gdjs._484_95AlienChillLoungeCode.eventsList1(runtimeScene);} //End of subevents
}

}


};

gdjs._484_95AlienChillLoungeCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects1.length = 0;
gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects2.length = 0;
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects2.length = 0;

gdjs._484_95AlienChillLoungeCode.eventsList2(runtimeScene);
gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects1.length = 0;
gdjs._484_95AlienChillLoungeCode.GDNewSpriteObjects2.length = 0;
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._484_95AlienChillLoungeCode.GDSecret_9595DoorObjects2.length = 0;


return;

}

gdjs['_484_95AlienChillLoungeCode'] = gdjs._484_95AlienChillLoungeCode;

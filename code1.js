gdjs._482_95RV_95PopUpShopCode = {};
gdjs._482_95RV_95PopUpShopCode.localVariables = [];
gdjs._482_95RV_95PopUpShopCode.idToCallbackMap = new Map();
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects3= [];
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects1= [];
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects2= [];
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects3= [];
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1= [];
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects2= [];
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects3= [];


gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNextModelBtnObjects1Objects = Hashtable.newFrom({"NextModelBtn": gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects1});
gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDSecret_95959595DoorObjects1Objects = Hashtable.newFrom({"Secret_Door": gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1});
gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNewSpriteObjects1Objects = Hashtable.newFrom({"NewSprite": gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1});
gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDSecret_95959595DoorObjects1Objects = Hashtable.newFrom({"Secret_Door": gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1});
gdjs._482_95RV_95PopUpShopCode.asyncCallback10271164 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs._482_95RV_95PopUpShopCode.localVariables);
{gdjs.evtTools.runtimeScene.replaceScene(runtimeScene, "03_HydroponicGrowLab", false);
}
gdjs._482_95RV_95PopUpShopCode.localVariables.length = 0;
}
gdjs._482_95RV_95PopUpShopCode.idToCallbackMap.set(10271164, gdjs._482_95RV_95PopUpShopCode.asyncCallback10271164);
gdjs._482_95RV_95PopUpShopCode.eventsList0 = function(runtimeScene, asyncObjectsList) {

{


{
const parentAsyncObjectsList = asyncObjectsList;
{
const asyncObjectsList = gdjs.LongLivedObjectsList.from(parentAsyncObjectsList);
asyncObjectsList.backupLocalVariablesContainers(gdjs._482_95RV_95PopUpShopCode.localVariables);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtTools.runtimeScene.wait(0.4), (runtimeScene) => (gdjs._482_95RV_95PopUpShopCode.asyncCallback10271164(runtimeScene, asyncObjectsList)), 10271164, asyncObjectsList);
}
}

}


};gdjs._482_95RV_95PopUpShopCode.asyncCallback10269996 = function (runtimeScene, asyncObjectsList) {
asyncObjectsList.restoreLocalVariablesContainers(gdjs._482_95RV_95PopUpShopCode.localVariables);
gdjs.copyArray(asyncObjectsList.getObjects("Secret_Door"), gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2);

{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2[i].addForce(350, 0, 1);
}
}

{ //Subevents
gdjs._482_95RV_95PopUpShopCode.eventsList0(runtimeScene, asyncObjectsList);} //End of subevents
gdjs._482_95RV_95PopUpShopCode.localVariables.length = 0;
}
gdjs._482_95RV_95PopUpShopCode.idToCallbackMap.set(10269996, gdjs._482_95RV_95PopUpShopCode.asyncCallback10269996);
gdjs._482_95RV_95PopUpShopCode.eventsList1 = function(runtimeScene) {

{


{
{
const asyncObjectsList = new gdjs.LongLivedObjectsList();
asyncObjectsList.backupLocalVariablesContainers(gdjs._482_95RV_95PopUpShopCode.localVariables);
for (const obj of gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1) asyncObjectsList.addObject("Secret_Door", obj);
runtimeScene.getAsyncTasksManager().addTask(gdjs.evtTools.runtimeScene.wait(0.10), (runtimeScene) => (gdjs._482_95RV_95PopUpShopCode.asyncCallback10269996(runtimeScene, asyncObjectsList)), 10269996, asyncObjectsList);
}
}

}


};gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDMerchZoneObjects1Objects = Hashtable.newFrom({"MerchZone": gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1});
gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNewSpriteObjects1Objects = Hashtable.newFrom({"NewSprite": gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1});
gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDMerchZoneObjects1Objects = Hashtable.newFrom({"MerchZone": gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1});
gdjs._482_95RV_95PopUpShopCode.eventsList2 = function(runtimeScene) {

{

gdjs.copyArray(runtimeScene.getObjects("NextModelBtn"), gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNextModelBtnObjects1Objects, runtimeScene, true, false);
}
if (isConditionTrue_0) {
gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].getBehavior("Animation").setAnimationIndex(gdjs.evtTools.common.mod((gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].getAnimation()) + 1, 5));
}
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
gdjs.copyArray(runtimeScene.getObjects("Secret_Door"), gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDSecret_95959595DoorObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNewSpriteObjects1Objects, runtimeScene, true, true);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDSecret_95959595DoorObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
}
}
}
}
if (isConditionTrue_0) {
/* Reuse gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1 */
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1[i].getBehavior("Opacity").setOpacity(255);
}
}

{ //Subevents
gdjs._482_95RV_95PopUpShopCode.eventsList1(runtimeScene);} //End of subevents
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.runtimeScene.sceneJustBegins(runtimeScene);
if (isConditionTrue_0) {
gdjs.copyArray(runtimeScene.getObjects("Equipped_Bottom"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_HandAccessories"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_Headwear___Equipped_Footwear"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_Top"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1);
gdjs.copyArray(runtimeScene.getObjects("MerchZone"), gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1);
gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
gdjs.copyArray(runtimeScene.getObjects("Secret_Door"), gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1[i].getBehavior("Opacity").setOpacity(0);
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1[i].hide();
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].hide();
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1[i].hide();
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1[i].hide();
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1[i].getBehavior("Opacity").setOpacity(0);
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].clearForces();
}
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("MerchZone"), gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.getCursorY(runtimeScene, "", 0) > 480;
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.getCursorY(runtimeScene, "", 0) < 1120;
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDMerchZoneObjects1Objects, runtimeScene, true, true);
}
}
}
if (isConditionTrue_0) {
{runtimeScene.getScene().getVariables().getFromIndex(0).setNumber(gdjs.evtTools.common.clamp(gdjs.evtTools.input.getCursorX(runtimeScene, "", 0), 160, 560));
}
{runtimeScene.getScene().getVariables().getFromIndex(1).setNumber(gdjs.evtTools.common.clamp(gdjs.evtTools.input.getCursorY(runtimeScene, "", 0), 550, 780));
}
{runtimeScene.getScene().getVariables().getFromIndex(2).setNumber(1);
}
}

}


{


let isConditionTrue_0 = false;
{
gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].setAngle(0);
}
}
}

}


{


let isConditionTrue_0 = false;
{
gdjs.copyArray(runtimeScene.getObjects("Equipped_Bottom"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_HandAccessories"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_Headwear___Equipped_Footwear"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1);
gdjs.copyArray(runtimeScene.getObjects("Equipped_Top"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1);
gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1[i].setPosition((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointX("")),(( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointY("")));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].setPosition((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointX("")),(( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointY("")));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1[i].setPosition((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointX("")),(( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointY("")));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1[i].setPosition((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointX("")),(( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getPointY("")));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].setZOrder((gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].getPointY("")));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].setZOrder((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getZOrder()) + 2);
}
}
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
{isConditionTrue_0 = (runtimeScene.getScene().getVariables().getFromIndex(2).getAsNumber() == 1);
}
if (isConditionTrue_0) {
gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].addForceTowardPosition((runtimeScene.getScene().getVariables().getFromIndex(0).getAsNumber()), (runtimeScene.getScene().getVariables().getFromIndex(1).getAsNumber()), 260, 0);
}
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
{isConditionTrue_0 = ((( gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length === 0 ) ? 0 :gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[0].getDistanceToPosition(runtimeScene.getScene().getVariables().getFromIndex(0).getAsNumber(), runtimeScene.getScene().getVariables().getFromIndex(1).getAsNumber())) < 12);
}
if (isConditionTrue_0) {
/* Reuse gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1 */
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1[i].setPosition(runtimeScene.getScene().getVariables().getFromIndex(0).getAsNumber(),runtimeScene.getScene().getVariables().getFromIndex(1).getAsNumber());
}
}
{runtimeScene.getScene().getVariables().getFromIndex(2).setNumber(0);
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("NewSprite"), gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDNewSpriteObjects1Objects, runtimeScene, true, false);
if (isConditionTrue_0) {
{runtimeScene.getScene().getVariables().getFromIndex(2).setNumber(0);
}
}

}


{

gdjs.copyArray(runtimeScene.getObjects("MerchZone"), gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1);

let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.isMouseButtonReleased(runtimeScene, "Left");
if (isConditionTrue_0) {
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.input.cursorOnObject(gdjs._482_95RV_95PopUpShopCode.mapOfGDgdjs_9546_9595482_959595RV_959595PopUpShopCode_9546GDMerchZoneObjects1Objects, runtimeScene, true, false);
}
if (isConditionTrue_0) {
gdjs.copyArray(runtimeScene.getObjects("Equipped_Top"), gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1);
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].getBehavior("Animation").setAnimationIndex(gdjs.evtTools.common.mod((gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].getAnimation()) + 1, 5));
}
}
{for(var i = 0, len = gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length ;i < len;++i) {
    gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1[i].hide(false);
}
}
}

}


};

gdjs._482_95RV_95PopUpShopCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects3.length = 0;

gdjs._482_95RV_95PopUpShopCode.eventsList2(runtimeScene);
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSpriteObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNextModelBtnObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDShopBGObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDSecret_9595DoorObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595TopObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595BottomObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595Headwear_9595_9595_9595Equipped_9595FootwearObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDEquipped_9595HandAccessoriesObjects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDNewSprite2Objects3.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects1.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects2.length = 0;
gdjs._482_95RV_95PopUpShopCode.GDMerchZoneObjects3.length = 0;


return;

}

gdjs['_482_95RV_95PopUpShopCode'] = gdjs._482_95RV_95PopUpShopCode;

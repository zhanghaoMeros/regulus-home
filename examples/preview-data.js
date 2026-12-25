/* Fictional, standalone UI fixture. Not loaded by the Home Assistant resource.
   Never copied from a real home or connected to a Home Assistant instance. */
import {DEMO_ROOMS} from '../src/config.js';
export const previewConfig={
 title:'REGULUS HOME · DEMO',subtitle:'示例家庭',rooms:DEMO_ROOMS,
 devices:[
  {id:'lamp',name:'台灯',room:'living',group:'照明',icon:'device',entity:'light.example_lamp',point:[2.5,.7,2.7]},
  {id:'climate',name:'温控器',room:'office',group:'环境',icon:'temp',entity:'climate.example_thermostat',entities:['sensor.example_temperature'],point:[7.5,.8,2]},
  {id:'plug',name:'示范插座',room:'studio',group:'电器',icon:'energy',entity:'switch.example_plug',entities:['sensor.example_power'],point:[4.5,.7,5.4],monitor_only:true},
  {id:'cleaner',name:'清洁设备',room:'living',group:'电器',icon:'robot',entity:'vacuum.example_cleaner',point:[4,.4,1.3]},
  {id:'humidity',name:'湿度计',room:'office',group:'环境',icon:'water',entity:'sensor.example_humidity',point:[8.4,.8,3.4]}
 ],
 environment:[{id:'temp',name:'室内温度',entity:'sensor.example_temperature',icon:'temp',history:true,days:1},{id:'humid',name:'室内湿度',entity:'sensor.example_humidity',icon:'water'},{id:'unknown',name:'空气质量',entity:'sensor.example_air',icon:'cloud'}],
 energy:[{id:'electricity',name:'电表读数',entity:'sensor.example_electricity',icon:'energy',history:true,days:7},{id:'water',name:'水表读数',entity:'sensor.example_water',icon:'water'},{id:'gas',name:'燃气表读数',entity:'sensor.example_gas',icon:'gas'}],
 network:{nodes:[{id:'gateway',name:'网关',role:'家庭入口',entity:'binary_sensor.example_gateway',latency:'sensor.example_latency'},{id:'switch',name:'交换机',role:'局域网',entity:'binary_sensor.example_switch',loss:'sensor.example_loss'},{id:'ap',name:'无线接入点',role:'Wi-Fi',entity:'binary_sensor.example_ap'}],links:[['gateway','switch'],['switch','ap']]}
};
const state=(v,name,unit='')=>({state:String(v),attributes:{friendly_name:name,...(unit?{unit_of_measurement:unit}:{})}});
const states={
 'light.example_lamp':state('on','示例台灯'),
 'climate.example_thermostat':state('heat','示例温控器'),
 'switch.example_plug':state('on','示例插座'),
 'vacuum.example_cleaner':state('docked','示例清洁设备'),
 'sensor.example_power':state('26','示例功率','W'),
 'sensor.example_temperature':state('22.4','示例温度','°C'),
 'sensor.example_humidity':state('48','示例湿度','%'),
 'sensor.example_air':state('unknown','示例空气质量'),
 'sensor.example_electricity':state('123.4','虚构电表','kWh'),
 'sensor.example_water':state('2.3','虚构水表','m³'),
 'sensor.example_gas':state('unavailable','虚构燃气表','m³'),
 'binary_sensor.example_gateway':state('on','示例网关'),
 'binary_sensor.example_switch':state('on','示例交换机'),
 'binary_sensor.example_ap':state('off','示例无线接入点'),
 'sensor.example_latency':state('2.1','示例延迟','ms'),
 'sensor.example_loss':state('0','示例丢包','%')
};
export const previewHass={
 config:{version:'DEMO ONLY'},user:{name:'Demo User',is_admin:true},states,
 async callApi(method,path){const entity=new URL('https://example.invalid/'+path).searchParams.get('filter_entity_id');if(!states[entity])return [[]];let end=Date.now(),start=end-(entity==='sensor.example_temperature'?1:7)*86400000;return [Array.from({length:42},(_,i)=>({state:i===15?'unavailable':String(entity==='sensor.example_temperature'?21.5+Math.sin(i*.43)*1.6:110+i*.28),last_changed:new Date(start+(end-start)*i/41).toISOString()}))]}
};

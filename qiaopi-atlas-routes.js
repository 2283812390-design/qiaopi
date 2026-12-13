/* Chart waypoints for illustrative voyages, in longitude east and latitude north. */
const qiaopiSeaRoute = (() => {
  const landings = {
    jinjiang: {name:'福建泉州·晋江', shore:'泉州湾南岸', point:[118.6956,24.7769],
      approach:[[118.1,23.44],[118.72,24.23],[118.95,24.56],[118.75336,24.80887]]},
    longhai: {name:'福建漳州·龙海', shore:'九龙江口南岸', point:[118.0521,24.3105],
      approach:[[117.70,23.36],[118.45,24.04],[118.20,24.34]]},
    raoping: {name:'广东潮州·饶平', shore:'柘林湾', point:[117.1754,23.6153],
      approach:[[117.36,23.30],[117.39,23.56],[117.30,23.56]]},
    huian: {name:'福建泉州·惠安', shore:'崇武近岸', point:[118.9029,24.9287],
      approach:[[118.10,23.44],[118.78,24.18],[119.15,24.68],[119.15,24.82]]},
    taishan: {name:'广东江门·台山', shore:'广海湾', point:[112.8354,21.9269],
      approach:[[113.20,19.60],[113.12,21.40],[113.10,21.72],[112.99,21.77],[112.88,21.80],[112.86,21.89]]},
    dongshan: {name:'福建漳州·东山', shore:'东山湾', point:[117.5167,23.75],
      approach:[[116.67,22.20],[117.48,23.39],[117.59,23.65],[117.56,23.73]]},
    chenghai: {name:'广东汕头·澄海', shore:'莱芜近岸', point:[116.8429,23.4388],
      approach:[[116.96,23.18],[116.98,23.32]]},
    zhangpu: {name:'福建漳州·漳浦', shore:'佛昙湾', point:[117.97102,24.16753],
      approach:[[116.9,22.64],[118.05,23.60],[118.15,23.99],[118.03,24.13]]}
  };
  const stories = {
    1890:['longhai','剧情设定为福建'],
    1900:['jinjiang','成片提及福建'],
    1910:['huian','寄达地未详'],
    1920:['zhangpu','剧情设定为福建'],
    1930:['dongshan','剧情设定为福建'],
    1938:['raoping','寄达地未详'],
    'kuala-lumpur-1930':['taishan','分镜设定为广东'],
    'penang-1938':['chenghai','剧情设定为广东']
  };
  const easternStrait = [[101.5,2.25],[102.1,1.9],[102.7,1.38],[103.25,1.20],
    [103.54,1.13],[103.82,1.17],[104.12,1.24],[104.46,1.45]];
  const southChinaSea = [[105.20,2.08],[105.41,3.36],[106.55,4.4],[108.05,7.25],[109.1,10],
    [110.6,13],[112.6,16.35],[114.25,19.06],[115.67,21.33]];
  const northernStrait = [[99.78,5.02],[99.98,4],[100.48,2.75],...easternStrait];
  const departures = {
    '马尼拉': [[120.88,14.55],[120.66,14.52],[120.45,14.27],[120.13,14.20],
      [119.48,14.74],[118.26,17.08],[117.64,20.57],[117.54,22.24]],
    '曼谷': [[100.59,13.42],[100.68,12.4],[101.28,10.86],[102.90,9.11],
      [104.95,7.94],[105.70,7.93],[107.35,8.9],...southChinaSea.slice(-5)],
    '曼谷1930': [[100.59,13.42],[100.34,12.42],[100.57,10.86],[102.30,8.42],
      [104.91,6.82],[106.38,7.31],[108.55,9.36],[110.55,12.46],[113.08,15.53],
      [115.30,18.38],[116.15,21.43]],
    '新加坡': [[103.85,1.19],[104.12,1.24],[104.46,1.45],...southChinaSea],
    '海防': [[106.90,20.62],[107.30,20.33],[108.17,19.8],[108.35,18.1],
      [109.26,17.05],[111.15,17.42],[113.10,19],[115.3,21.11]],
    '槟城': [[100.16,5.35],...northernStrait,...southChinaSea],
    '吉隆坡': [[101.22,2.89],[101.17,2.58],...easternStrait,...southChinaSea],
    '仰光': [[96.46,16.24],[96.62,15.10],[96.70,12.80],[96.94,10],
      [97.55,7.4],[98.33,6.22],[99.14,5.70],...northernStrait,...southChinaSea]
  };
  return (port, storyId) => {
    const [region, source] = stories[storyId] || ['chenghai','寄达地未详'];
    const landing = landings[region];
    const departure=departures[port==='曼谷' && String(storyId)==='1930'?'曼谷1930':port];
    // The Taishan voyage heads west before the shipping corridor reaches eastern Guangdong.
    const outbound = port === '吉隆坡' && region === 'taishan' ?
      departure.slice(0,-2) : departure;
    const note = source + ' · ' + landing.shore + '到岸示意';
    return {name:landing.name, note, point:landing.point,
      waypoints:outbound ? [...outbound,...landing.approach,landing.point] : []};
  };
})();

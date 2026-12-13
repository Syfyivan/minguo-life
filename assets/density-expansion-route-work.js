// 民国人生 · 71 路线岗位四连场密度包 v0.7.24
// 用已有的逐路线职业档案补足上工、权限冲突、同事变化与服务对象答复；人物和机构均为合成虚构。
(function (root) {
  'use strict';

  var C = root.MINGUO_GAME_CONTENT;
  if (!C) throw new Error('MINGUO_GAME_CONTENT is required before density-expansion-route-work.js');

  C.version = '0.7.24';

  var sourceFallbacks = {
    subeipoor: ['SRC-F02-SOCIAL-AFFAIRS', 'SRC-F02-FLOOD-1931'],
    jiangnanshen: ['SRC-D19-NJU-COURSES', 'SRC-D21-SHANGHAI-PRESS'],
    shanghaigongshang: ['SRC-F05-SHANGHAI-SOCIETY', 'SRC-D47-SH-FINANCE-ARCHIVES'],
  };
  var categories = ['first-shift', 'authority-conflict', 'colleague-change', 'public-answer'];
  var effects = {
    'first-shift': { craft: 2, money: 1, mind: -1 },
    'authority-conflict': { mind: 1, network: -1, money: -1 },
    'colleague-change': { relation: 1, network: 1, money: -1 },
    'public-answer': { network: 2, money: 1, mind: -1 },
  };
  var lateRouteScope = {
    'macao-tourism-entertainment-concession': { minYear: 1962, post1949Choices: ['macau'] },
  };

  function routeProfile(routeKey, gender) {
    var genderProfiles = C.routeCareerProfilesByGender && C.routeCareerProfilesByGender[routeKey];
    return (genderProfiles && genderProfiles[gender]) || (C.routeCareerProfiles && C.routeCareerProfiles[routeKey]);
  }

  function sourceIdsFor(routeKey) {
    var ids = [];
    (C.ordinaryEvents || []).forEach(function (event) {
      if (!event.routes || event.routes.indexOf(routeKey) < 0) return;
      (event.sourceIds || []).forEach(function (sourceId) {
        if (C.reviewSources[sourceId] && ids.indexOf(sourceId) < 0) ids.push(sourceId);
      });
    });
    var familyKey = (C.routes[routeKey] || {}).family;
    (sourceFallbacks[familyKey] || []).forEach(function (sourceId) {
      if (C.reviewSources[sourceId] && ids.indexOf(sourceId) < 0) ids.push(sourceId);
    });
    return ids.slice(0, 4);
  }

  function passage(profile, category) {
    var role = profile.role || '行当伙计';
    var workplace = profile.workplace || '所在处所';
    var employer = profile.employer || '东家';
    var supervisor = profile.supervisor || '管事';
    var colleague = profile.colleague || '同班伙伴';
    var publicPerson = profile.publicPerson || '老主顾';
    var terms = profile.terms || '工钱按约结清';
    var duties = profile.duties || '当日分内活计';

    if (category === 'first-shift') {
      return '天刚蒙蒙亮，你头一回以「' + role + '」的身份踏进' + workplace + '。' + supervisor + '背着手把规矩交代得一清二楚，领着你上手干完' + duties + '。午歇时' + colleague + '悄悄递来半碗温茶，教你盯紧交接折子别吃闷亏；收工时' + employer + '验过活计点点头，按「' + terms + '」给你记了头一笔实在工分。';
    }
    if (category === 'authority-conflict') {
      return '在' + workplace + '赶活到半夜，' + supervisor + '忽然拿来一笔明显不在你手上的错账，板着脸要你先签字顶下来“回头再补”。你心里明白这口黑锅背不得，沉住气请来' + colleague + '对照当日台账，把经手前后理得清清楚楚。' + employer + '最终没再强压，虽少赚了点迎合的赏钱，腰杆倒挺得笔直。';
    }
    if (category === 'colleague-change') {
      return '收工路上，' + colleague + '闷头走了半条街才叹气告诉你：家里老亲病重加上工钱吃紧，准备辞去' + workplace + '的差事另谋活路。临走前你们俩把共经手的物件与手头活计交接利索，' + supervisor + '顺势把空出的那一截担子也压到了你肩上。人走茶凉是常事，独独心里空落落了好些天。';
    }
    return publicPerson + '一大早揣着旧凭据找进' + workplace + '，连声追问先前的托付为何迟迟没着落。你没拿敷衍话打发，先替对方倒杯热茶，再按「' + terms + '」把已办妥、待返工和实在难办之处一条条讲明白。虽然折腾了一整晌多费了不少口舌，临走时' + publicPerson + '脸色缓了下来，连称这处铺面办事到底还有个准谱。';
  }

  function genderTexts(routeKey, category) {
    return {
      男: passage(routeProfile(routeKey, '男'), category),
      女: passage(routeProfile(routeKey, '女'), category),
    };
  }

  function install(routeKey, routeIndex, category, categoryIndex) {
    var route = C.routes[routeKey];
    var sourceIds = sourceIdsFor(routeKey);
    var texts = genderTexts(routeKey, category);
    var scope = lateRouteScope[routeKey] || { maxYear: 1949 };
    var event = Object.assign({
      id: 'density-route-' + String(routeIndex + 1).padStart(2, '0') + '-' + category,
      title: route.name + ' · ' + ({
        'first-shift': '第一个完整工作日',
        'authority-conflict': '主管与权限冲突',
        'colleague-change': '同事的工作发生变化',
        'public-answer': '顾客或服务对象得到答复',
      })[category],
      text: texts['男'],
      textByGender: texts,
      routes: [routeKey],
      minAge: routeKey === 'macao-tourism-entertainment-concession' ? 45 : 16,
      maxAge: 72,
      priority: 26,
      delta: effects[category],
      sourceIds: sourceIds,
      reviewStatus: 'structured-route-profile-source-linked-first-pass-reviewed',
      reviewNote: '以逐路线职业档案生产并检查岗位、地点、上级、同事、服务对象、当年结果和后续影响；仍需五千场景完成后的逐条文字终审。',
      densityPack: 'route-work-v1',
      densityCategory: category,
      routeWorkFacets: ['specific-role', 'specific-workplace', 'supervisor', 'colleague', 'public-person', 'same-year-result', 'later-consequence'],
    }, scope);
    C.ordinaryEvents.push(event);
  }

  var routeKeys = Object.keys(C.routes);
  routeKeys.forEach(function (routeKey, routeIndex) {
    if (!routeProfile(routeKey, '男') || !routeProfile(routeKey, '女')) {
      throw new Error('route career profiles are required for both genders: ' + routeKey);
    }
    categories.forEach(function (category, categoryIndex) {
      install(routeKey, routeIndex, category, categoryIndex);
    });
  });

  C.densityExpansion = C.densityExpansion || {};
  C.densityExpansion.routeWorkV1 = {
    version: '0.7.24', routeCount: routeKeys.length, scenesPerRoute: categories.length,
    sceneCount: routeKeys.length * categories.length, categories: categories,
    note: '第二批完整人生密度包：七十一条路线岗位四连场；不代表五千条场景总门槛已经完成。',
  };
})(typeof window !== 'undefined' ? window : globalThis);

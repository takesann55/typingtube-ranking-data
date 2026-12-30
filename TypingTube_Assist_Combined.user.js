// ==UserScript==
// @name         TypingTube アシスト
// @namespace    https://typing-tube.net/
// @version      8.4.2
// @description  ユーザー識別カラー・フォロー、ブロックユーザー表示・コメントリアクション表示切替・ライブリアクション一括送信・過去ランキングから検索・拡張プレイリストの追加・プレイ中のフォーカス・tabキーでかな入力に切り替え・等幅フォント設定・リプレイ対戦・全体チャットの右側表示・ルーム設定プリセット・更新案内
// @match        https://typing-tube.net/*
// @match        https://www.typing-tube.net/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_addStyle
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @connect      api.github.com
// @updateURL    https://raw.githubusercontent.com/takesann55/typingtube-ranking-data/main/TypingTube_Assist_Combined.user.js
// @downloadURL  https://raw.githubusercontent.com/takesann55/typingtube-ranking-data/main/TypingTube_Assist_Combined.user.js
// @homepageURL  https://github.com/takesann55/typingtube-ranking-data
// @run-at       document-start
// ==/UserScript==

(function startTypingTubeAssist(){
  'use strict';
  if(window.top!==window || document.__ttAssistHub)return;
  if(!document.documentElement){
    document.addEventListener('DOMContentLoaded',startTypingTubeAssist,{once:true});
    return;
  }
  document.__ttAssistHub=true;
  const TT_RELEASE = {
    version: '8.4.2',
    updatedAt: '2026/12/30 JST',
    changes: [
      '選曲ツール内の「選曲範囲」に未分類曲とフォルダのチェック一覧が隠れる不具合を修正しました。',
      '対戦ルームの「曲を検索」に「プレイ履歴」タブを追加しました。',
      'プレイ履歴から「もっと読み込む」を追加しました。'
    ]
  };
  function installNotice(auto){
    const signature=JSON.stringify(TT_RELEASE);
    let hash=2166136261;
    for(let i=0;i<signature.length;i++)hash=Math.imul(hash^signature.charCodeAt(i),16777619);
    const key='tt-assist-notice:'+TT_RELEASE.version;
    const stamp=(hash>>>0).toString(36);
    let active=null,pending=false,paused=false;
    const ready=()=>document.body && !document.hidden && !paused && !document.documentElement.hasAttribute('data-turbo-preview');
    const read=()=>GM_getValue(key,'')===stamp;
    function render(manual=false){
      if(active || !ready() || (!manual && (!auto || read() || document.querySelector('dialog[open]'))))return;
      const host=document.createElement('dialog');
      host.id='tt-release-notice';host.setAttribute('data-turbo-temporary','');
      host.setAttribute('aria-label','TypingTube アシストの更新内容');
      host.style.cssText='position:fixed;inset:0;margin:auto;padding:0;border:0;border-radius:14px;width:min(480px,calc(100vw - 28px));max-height:calc(100dvh - 32px);background:#1d1c21;box-shadow:0 9px 38px #0007;color:#f7f6f5;z-index:2147483646';
      const wrap=document.createElement('div');host.append(wrap);
      const root=wrap.attachShadow({mode:'open'});
      root.innerHTML=`<style>
      :host{display:block;font:14px/1.6 system-ui,sans-serif;color:#f7f6f5}
      section{box-sizing:border-box;max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;padding:18px 20px;background:#1d1c21;border:1px solid #59525a;border-radius:14px;box-shadow:0 9px 38px #0007}
      h2{margin:0 24px 0 0;font-size:17px}time{font-size:12px;color:#cbc6c3}
      b{color:#ff9d51}ul{padding:0 0 0 1.35em;margin:13px 0}li{margin:6px 0;white-space:pre-line;overflow-wrap:anywhere}li::marker{color:#ff9d51}
      button{border:0;border-radius:7px;font:inherit;font-weight:650;cursor:pointer}
      #done{display:block;margin-left:auto;padding:5px 20px;background:#ffa257;color:#20160f}
      #close{position:absolute;top:12px;right:13px;color:inherit;font-size:19px;background:none}
    </style><section role="dialog" aria-labelledby="title"><button id="close" type="button" aria-label="閉じる">×</button><h2 id="title">TypingTube アシスト <b></b></h2><time></time><ul></ul><button id="done" type="button">理解した。閉じる</button></section>`;
    root.querySelector('b').textContent='v'+TT_RELEASE.version;
    root.querySelector('time').textContent='更新：'+TT_RELEASE.updatedAt;
    for(const note of TT_RELEASE.changes){
      const li=document.createElement('li');li.textContent=note;root.querySelector('ul').append(li);
    }

      let seen=false;
      function mark(){
        if(!seen && host.isConnected && ready() && host.open){
          GM_setValue(key,stamp);seen=true;
        }
      }
      const close=()=>{mark();if(host.open)host.close();host.remove();if(active===host)active=null;};
      for(const b of root.querySelectorAll('button'))b.addEventListener('click',close);
      host.addEventListener('cancel',e=>{e.preventDefault();close();});
      host.addEventListener('close',()=>{host.remove();if(active===host)active=null;},{once:true});
      host.addEventListener('keydown',e=>e.stopPropagation());
      document.body.append(host);
      try{host.showModal();}catch{host.remove();return;}
      active=host;
      return new Promise(resolve=>{
        let done=false;
        const finish=()=>{if(!done){done=true;document.removeEventListener('visibilitychange',finish);host.removeEventListener('close',finish);resolve();}};
        document.addEventListener('visibilitychange',finish);
        host.addEventListener('close',finish);
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          try{if(!done && host.getClientRects().length)mark();}finally{finish();}
        }));
      });
    }
    function show(){
      if(active && !active.isConnected)active=null;
      if(active && ready() && active.open && active.getClientRects().length){if(!read())GM_setValue(key,stamp);return;}
      if(!auto || pending || active || !ready() || read())return;
      pending=true;
      const task=()=>render(false);
      Promise.resolve().then(()=>navigator.locks?.request?navigator.locks.request(key,task).catch(task):task()).finally(()=>{pending=false;});
    }
    if(auto){
      for(const name of ['DOMContentLoaded','visibilitychange','turbo:load','turbo:render'])document.addEventListener(name,show);
      document.addEventListener('close',show,true);
      window.addEventListener('pageshow',show);
      document.addEventListener('turbo:before-cache',()=>{paused=true;active?.close();active?.remove();active=null;});
      for(const name of ['turbo:render','turbo:load'])document.addEventListener(name,()=>{paused=false;show();});
      if(document.readyState!=='loading')show();
    }
    return ()=>render(true);
  }

  const roomHeightKey='tt-room-chat-height-v1';
  const roomHeightDefault=200, roomHeightMin=100, roomHeightMax=800;
  const TTA=(()=>{
    const storage='tt-assist-features-v1',font='tt-roma-font-v1',audio='tt-line-tones-v1',random='tt-extended-playlist-random-settings-v1';
    const groups=[],fields=new Map();
    let group;
    const category=(id,name,icon,view='battle')=>{group={id,name,icon,view,rows:[]};groups.push(group);};
    function add(key,label,initial=true,hint='',extra={}){
      const row={key,label,initial,hint,group,type:'switch',...extra};
      group.rows.push(row);fields.set(key,row);return row;
    }
    const number=(key,label,value,min,max,step,unit,extra={})=>add(key,label,value,'',{type:'number',min,max,step,unit,...extra});
    const stored=(key,label,value,store,prop,hint='')=>add(key,label,value,hint,{store,prop});
    category('battle','対戦画面','columns-gap');
    for(const [key,title] of [['sideLayout','動画を左、スコアボードを右に配置'],['fitBoard','スコアボードの高さを動画に合わせる'],['expandLines','長いラインでプレイ枠を右に広げる']]){
      stored(key,title,true,audio,key);
      if(key==='sideLayout')number('scale','動画・プレイ枠の倍率',100,50,200,10,'%',{store:audio,prop:'scale',requires:key});
    }
    number('boardMin','スコアボードの最小幅',330,260,640,10,'px',{requires:'sideLayout'});
    number('boardGap','動画とスコアボードの間隔',12,0,48,1,'px',{requires:'sideLayout'});
    add('stable','空白行・スキップ案内の縦揺れ防止');
    add('noWrap','長い行の折り返し防止',true,'横幅の自動拡張・縦揺れ防止を使う行は1行で表示します。');
    add('alignScore','ミスとコンボの列をそろえる');
    add('alignCheer','応援マークをスコアの左に整列');
    number('countWidth','ミス・コンボ列の幅',3.6,2.5,6,.1,'rem',{requires:'alignScore'});
    category('input','入力・フォント','keyboard');
    stored('customFont','見本のアルファベットを変更',false,font,'enabled');
    add('fontName','フォント','Consolas','端末にないフォントは等幅フォントで代用します。',{type:'select',choices:['TypingTube標準','Consolas','Courier New','Cascadia Mono','Lucida Console','JetBrains Mono'],store:font,prop:'font',requires:'customFont'});
    stored('upper','アルファベットを大文字で表示',false,font,'uppercase').requires='customFont';
    number('fontSize','文字サイズ',null,8,96,.1,'px',{store:font,prop:'size',requires:'customFont'});
    number('spacing','文字間隔',null,-3,20,.1,'px',{store:font,prop:'spacing',requires:'customFont'});
    stored('join','入力済みと次の文字のすき間を除去',true,font,'joinBattle');
    add('focus','クリックでプレイ枠にフォーカス');
    add('focusRing','フォーカス中の枠線');
    add('cursor','フォーカス中にポインターを隠す');
    add('focusNote','入力方法と練習スコアの案内');
    add('soloTab','個人練習でTab入力切替');
    add('practiceTab','観戦中の練習でTab入力切替',true,'',{requires:'focus'});
    add('battleTab','対戦本番でTabかなガイド',true,'本番では見本の表示だけが変わります。',{requires:'focus'});
    category('replay','リプレイ','play-circle');
    add('soloReplay','個人プレイでリプレイと競う');
    add('mine','自分のプレイ履歴から選択',true,'',{requires:'soloReplay'});
    add('rankReplay','ランキングから相手を選択',true,'',{requires:'soloReplay'});
    number('top','対象の上位人数',20,1,20,1,'人',{requires:'rankReplay'});
    add('replayDetails','候補の不足データを自動取得',true,'正打数や正打率などをリプレイから補います。',{requires:'soloReplay'});
    stored('previous','曲のオンライン対戦で前回の自分と競う',false,'tt-battle-previous-v1');
    add('ghostScore','対戦中の相手・自分のスコアと差');
    add('ghostSub','リプレイの見本を2行で表示');
    add('ghostEnd','終了時のリプレイ対戦結果');
    add('flash','対戦相手のミスでリプレイ欄を光らせる');
    number('flashOpacity','点滅の濃さ',32,1,100,1,'%',{requires:'flash'});
    add('ruby','標準リプレイのルビ表示');
    add('palette','標準リプレイに文字色を反映');
    category('sound','効果音','volume-up');
    add('practiceCues','個人練習のライン音');
    add('battleCues','オンライン対戦・観戦練習のライン音');
    number('lineVolume','ライン開始音',0,0,100,1,'%',{store:audio,prop:'lineVolume',tone:'line'});
    number('finishVolume','最終ライン終了音',0,0,100,1,'%',{store:audio,prop:'finishVolume',tone:'finish'});
    stored('replaySound','標準リプレイの効果音',false,audio,'replay','音量0%で消音。対戦相手のリプレイは常に無音です。');
    add('replayKey','正打音',true,'',{requires:'replaySound'});
    add('replayMiss','ミス音',true,'',{requires:'replaySound'});
    add('replayCues','リプレイのライン音',true,'',{requires:'replaySound'});
    category('lobby','ロビー・ルーム','people','lobby');
    add('lobby','全体チャットを一覧の右に配置');
    number('lobbyWidth','ルーム一覧の幅',36,25,60,1,'%',{requires:'lobby'});
    add('openChat','全体チャットを自動で開く',true,'',{requires:'lobby'});
    add('chatGrid','発言者・本文・時刻を整列',true,'',{requires:'lobby'});
    number('chatSize','チャット文字サイズ',15,10,26,1,'px',{requires:'chatGrid'});
    add('jump','「最新へ」ボタン',true,'',{requires:'lobby'});
    add('songPresets','曲ルームの作成プリセット');
    add('wordPresets','単語帳ルームの作成プリセット');
    add('autoPreset','既定のプリセットを自動適用');
    add('order','ルーム各欄の並べ替えと順序の復元',true,'「ゲーム開始」も上下の矢印で移動できます。ライブイベント広告は常に各欄の下に表示します。');
    add('roomInvite','招待リンクをコピーするボタンをルーム名の右に移動');
    add('fixedRoomChat','ルーム内チャットの高さを固定',true,'右下のドラッグや見出しのボタンで調整できます。次回も同じ高さで開きます。');
    number('roomChatHeight','チャット欄の高さ',roomHeightDefault,roomHeightMin,roomHeightMax,1,'px',{requires:'fixedRoomChat',store:roomHeightKey});
    add('hideSystemRecommend','システムおすすめを隠す',false,'対戦ルームの選曲欄に後から表示されるおすすめだけを非表示にします。');
    add('hold','一人のときのルーム維持機能',true,'オフで機能を停止。オンでもホスト本人がルーム設定で有効にした場合のみ、離席中も在席を通知します。');
    category('chat','チャット・ユーザー','chat-left-text','lobby');
    add('linkify','コメントをハイパーリンク化',true,'http・https・ttp・ttps に対応。リンクは別タブで開きます。');
    add('color','ユーザー別の色分け');
    add('star','フォロー中の★印');
    add('nick','独自の名前を表示');
    add('tooltip','ユーザー名にID・詳細を表示');
    add('block','ブロックした人の発言を隠す',true,'オフにしてもブロック一覧は残ります。');
    add('kebab','各コメントの「⋮」メニュー');
    add('lists','入力欄の「…」メニュー');
    add('online','一覧で最近の発言者を上に表示',true,'',{requires:'lists'});
    number('seenMinutes','オンラインとみなす時間',5,1,60,1,'分',{requires:'online'});
    stored('hideReactions','チャットのリアクションを隠す',false,'ttHideChatReactions');
    add('followButton','プロフィールのフォローボタン');
    add('nickButton','プロフィールの独自名ボタン');
    add('blockButton','プロフィールのブロックボタン');

    category('playlist','プレイリスト','music-note-list','playlist');
    add('editor','専用タブのプレイリスト編集');
    add('roomList','対戦ルームの拡張プレイリスト');
    add('roomPlayHistory','対戦ルームの「プレイ履歴」タブ',true,'自分のタイピング履歴を最近のプレイ順に表示します。',{requires:'roomList'});
    add('laterList','あとでプレイの拡張タブ');
    add('detail','曲ページからフォルダに保存');
    add('wide','ルームの曲検索ウィンドウを広げる',true,'',{requires:'roomList'});
    number('listWidth','ウィンドウの最大幅',1200,600,1800,20,'px',{requires:'wide'});
    add('listSearch','検索・登録タブ');
    add('autoSearch','入力後に自動検索',true,'',{requires:'listSearch'});
    number('delay','検索までの待ち時間',400,100,2500,50,'ms',{requires:'autoSearch'});
    add('tabs','最後に開いたタブを記憶');
    add('autoFocus','検索欄・曲数欄に自動フォーカス');
    add('thumb','曲のサムネイル');
    add('meta','難易度・制作者などの曲情報');
    add('view','曲／譜面の閲覧プルダウン');
    add('picker','曲ごとの保存先フォルダボタン');
    add('localFilter','開いたフォルダの絞り込み欄');
    add('folderEdit','フォルダの作成・変更・移動・削除');
    add('removeSong','曲の削除ボタン');
    add('importList','標準リストから取り込む');
    add('addId','ID・URLで保存');
    add('backup','バックアップの書き出し');
    add('restore','バックアップから復元');
    category('random','選曲・提案','shuffle','playlist');
    add('random','ランダム選曲ツール');
    stored('randomOpen','選曲ツールを開いた状態にする',true,'tt-extended-playlist-random-visible-v1').requires='random';
    number('count','ランダム選曲数',1,1,99999,1,'曲',{store:random,prop:'count',requires:'random'});
    stored('nested','子フォルダの下の階層も含める',false,random,'nested').requires='random';
    add('drawn','選曲結果の曲リスト',true,'',{requires:'random'});
    add('propose','拡張プレイリストから曲を提案',true,'',{requires:'roomList'});
    stored('auto','選曲後に自動で提案',false,random,'auto','ルームの曲数欄でEnterを押すと送信します。プレビューでは送信しません。').requires='propose';
    add('history','提案の記録・連続提案の除外');
    number('gap','直近の提案から除外',10,0,1000,1,'曲',{store:'tt-extended-playlist-proposal-gap-v1',requires:'history'});
    number('historyCount','履歴の表示件数',20,1,1000,1,'曲',{requires:'history'});
    category('other','検索・ライブ・その他','sliders','other');
    add('rank','過去ランキングから曲を検索');
    number('results','検索結果の上限',100,1,500,1,'件',{requires:'rank'});
    add('rankDates','ランキングの更新日時を取得',true,'',{requires:'rank'});
    add('monthly','人気ランキングのページ移動で条件を維持');
    add('bulk','ライブ中のリアクション一括送信');
    number('bulkMax','一括送信の上限',10,1,10,1,'個',{requires:'bulk'});
    add('prebuy','ライブのリアクション一括事前購入');
    add('nativeOptions','サイトの設定画面にも拡張項目を表示');
    add('historyDelete','自分のプレイ履歴の削除ボタンを補助',true,'標準の削除フォームか履歴IDと送信形式を確認できる行だけが対象です。サーバーで保護された記録は削除できません。');
    add('notice','更新案内を更新ごとに一度だけ表示');
    const master=add('enabled','アシスト機能を使う');
    group.rows.pop();
    const read=(k,def)=>GM_getValue(k,def);
    function snapshot(){
      const cache=new Map(),values={};
      for(const f of fields.values()){
        const key=f.store||storage;
        if(!cache.has(key))cache.set(key,read(key,null));
        const object=cache.get(key);
        let value=!f.store ? object?.[f.key] : f.prop ? object?.[f.prop] : object;
        if(f.tone && object?.[f.tone]===false)value=0;
        const ok=f.type==='switch'?typeof value==='boolean':f.type==='select'?f.choices.includes(value):
          Number.isFinite(value) && value>=f.min && value<=f.max;
        values[f.key]=ok?value:f.initial;
      }
      return values;
    }
    function save(initial,draft){
      const updates=new Map();
      for(const f of fields.values()){
        if(initial[f.key]===draft[f.key])continue;
        const key=f.store||storage,prop=f.store?f.prop:f.key;
        if(!prop){updates.set(key,draft[f.key]);continue;}
        if(!updates.has(key))updates.set(key,{...read(key,{})});
        const object=updates.get(key);
        object[prop]=draft[f.key];
        if(f.tone)delete object[f.tone];
      }
      for(const [key,value] of updates)GM_setValue(key,value);
    }
    const current=snapshot();
    const api={groups,fields,snapshot,save,current,master,previewTone:null};
    return api;
  })();
  const opt=TTA.current;
  const HISTORY = '/my/play_history';
  function localURL(href, base = location.href) {
    if (!href) return null;
    try {
      const u = new URL(href, base);
      return u.origin === location.origin && !u.username && !u.password ? u : null;
    } catch { return null; }
  }

  function historyURL(movie, page) {
    const u = new URL(HISTORY, location.origin);
    if (movie) u.searchParams.set('movie_id', movie);
    u.searchParams.set('tab', 'typing');
    if (page) u.searchParams.set('page', page);
    return u.href;
  }

  function nextHistory(doc, base, movie) {
    const here = new URL(base);
    const page = Number(here.searchParams.get('page') || 1);
    const links = [...doc.querySelectorAll('a[rel~="next"],link[rel~="next"],.pagination a[href],nav.pagination-plate a[href],.pager a[href],a[href*="page="]')];
    for (const a of links) {
      const u = localURL(a.getAttribute('href'), base);
      if (u?.pathname.replace(/\/$/,'') !== HISTORY || (!movie && u.searchParams.get('mode')) || u.searchParams.getAll('movie_id').some(v => v !== movie) ||
          u.searchParams.getAll('tab').some(v => v !== 'typing')) continue;
      const next = u.searchParams.get('page');
      if (/^[1-9]\d*$/.test(next) && Number(next) === page + 1) return historyURL(movie, next);
    }
    return null;
  }

  async function readPlayResource(path, signal, json = false, post = false){
    const headers = json ? {'X-Requested-With':'XMLHttpRequest',Accept:'application/json'} : {Accept:'text/html'};
    if(post) headers['X-CSRF-Token'] = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const expected = new URL(path,location.origin);
    const history = expected.pathname === HISTORY;
    const r = await fetch(path,{...(history?{cache:'no-store'}:{}),method:post?'POST':'GET',headers,credentials:'same-origin',mode:'same-origin',signal});
    if (!r.ok) {
      if(r.status===401 || r.status===403) throw Error('ログイン状態またはリプレイの閲覧権限を確認してください。');
      if(r.status===404 && post) throw Object.assign(Error('このリプレイは公開されていないか、保存されていません。'),{status:404});
      throw Error('取得できませんでした（HTTP ' + r.status + '）。');
    }
    if (r.redirected || (history && r.url)) {
      const landed = new URL(r.url,location.origin);
      if (/login|sign_in|signup/i.test(landed.pathname)) throw Error('ログイン後に再読み込みしてください。');
      if (history && (landed.origin !== location.origin || landed.pathname.replace(/\/$/,'') !== HISTORY ||
          landed.searchParams.get('movie_id') !== expected.searchParams.get('movie_id') ||
          (landed.searchParams.get('tab') || 'typing') !== 'typing' ||
          (landed.searchParams.get('page') || '1') !== (expected.searchParams.get('page') || '1'))) {
        throw Error('タイピング履歴を開けませんでした。ログイン状態を確認してください。');
      }
    }
    if (json) return r.json();
    return new DOMParser().parseFromString(await r.text(),'text/html');
  }

  const battleGames=['bt-play','battle-play'];
  const soloGames=['tp-game','typing--game','typing-game'];
  const isBattle=id=>battleGames.includes(id);
  const battleName=root=>root?.matches('[data-controller~="bt-play"]')?'bt-play':'battle-play';
  const showRelease=installNotice(opt.enabled && opt.notice);
  const chatOwners=['bt-lobby','v-lobby','bt-room','v-room','bt-chat','lv-show','lv-lobby'];
  const chatTarget=name=>chatOwners.map(id=>'[data-'+id+'-target~="'+name+'"]').join(',');
  const chatLogs=':is('+chatTarget('chatMessages')+',[data-battle-navigation-room] [role="log"],[data-controller~="lv-show"] [role="log"],[data-controller~="lv-lobby"] [role="log"])';
  const nativeRows=chatLogs+' > :is(div,li)';
  function linkComment(target){
    const pattern=/(?:https?|ttps?):\/\/(?:(?![,;|]h?ttps?:\/\/)[^\s<>"\x60，、。！？「」『』【】（）［］《》〈〉：；…　])+/gi;
    const process=part=>{
      if(part.nodeType===1){
        if(part.matches('a,button,input,textarea,script,style,code,pre,[contenteditable="true"]'))return;
        for(const child of [...part.childNodes])process(child);
        return;
      }
      if(part.nodeType!==3 || !/ttps?:\/\//i.test(part.data))return;
      const text=part.data;
      const buf=document.createDocumentFragment();
      let prev=0;
      for(const m of text.matchAll(pattern)){
        const start=m.index;
        if(start && /[a-z0-9_]/i.test(text[start-1]))continue;
        let shown=m[0].replace(/[,;|]+$/g,"");
        const suffix=shown.match(/^(h?ttps?:\/\/[a-z0-9_.:\-]+(?:[/?#][\x21-\x7e]*)?)(?=[^\x00-\x7f])/i);
        if(suffix && suffix[1].includes('.') && !/[/?#=]$/.test(suffix[1]))shown=suffix[1];
        shown=shown.replace(/[.,;:!?'|]+$/g,'');
        for(const [l,r] of [['(',')'],['[',']'],['{','}']]){
          let balance=shown.split(r).length-shown.split(l).length;
          while(balance-->0 && shown.endsWith(r))shown=shown.slice(0,-1);
        }
        let url;
        try{url=new URL(/^h/i.test(shown)?shown:'h'+shown);}catch{continue;}
        if(!/^https?:$/.test(url.protocol) || !url.hostname || url.username || url.password || shown.includes('\\') ||
          (!url.hostname.includes('.') && !url.hostname.startsWith('[') && url.hostname!=='localhost'))continue;
        const a=node('a','tt-chat-link',shown);
        a.href=url.href;a.title=url.href;a.target='_blank';a.rel='noopener noreferrer nofollow ugc';
        a.style.cssText='text-decoration:underline;overflow-wrap:anywhere;color:var(--accent,#ee8833)';
        a.setAttribute('data-turbo','false');
        buf.append(text.slice(prev,start),a);
        prev=start+shown.length;
      }
      if(prev){buf.append(text.slice(prev));part.replaceWith(buf);}
    };
    process(target);
  }
  if(opt.enabled && opt.linkify){
    const selector='.lobby-chat-msg-text,.le-chat-msg-text,.room-chat-msg-text,.live-chat-msg-text,.chat-message-text,.comment-body,.comment-text,.movie-comment-body,.movie-comment-text,[data-comment-target="body"],'+nativeRows+' > span:first-child + span';
    const scan=part=>{
      if(part.nodeType!==1 && part.nodeType!==3)return;
      const container=(part.nodeType===1?part:part.parentElement)?.closest(selector);
      if(container){linkComment(container);return;}
      if(part.nodeType===1)part.querySelectorAll(selector).forEach(linkComment);
    };
    const observe=()=>{
      scan(document.body);
      new MutationObserver(records=>{
        const boxes=new Set();
        for(const r of records){
          if(r.type==='characterData'){if(/ttps?:\/\//i.test(r.target.data))boxes.add(r.target);}
          else for(const n of r.addedNodes)if(n.nodeType===1 || (n.nodeType===3 && /ttps?:\/\//i.test(n.data)))boxes.add(n);
        }
        for(const n of boxes)if(n.isConnected)scan(n);
      }).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
    };
    if(document.body)observe();else document.addEventListener('DOMContentLoaded',observe,{once:true});
  }


  if(opt.enabled && opt.historyDelete){
    const page=()=>/^\/my\/play_history\/?$/.test(location.pathname);
    const rowSelector='.play-history-row,[data-controller~="delete-confirm"] > section > article';
    function nativeAction(form){
      if(!form || !/^post$/i.test(form.getAttribute('method')||''))return null;
      try{
        const url=new URL(form.getAttribute('action'),location.href);
        if(url.origin!==location.origin || url.username || url.password)return null;
        const id=/^\/my\/play_history\/([1-9]\d*)\/?$/.exec(url.pathname)?.[1];
        if(id && form.querySelector('input[name="_method"]')?.value?.toLowerCase()==='delete')return {url,id,form};
        if(url.pathname==='/my/play_history' && url.searchParams.get('method')==='delete'){
          const value=form.querySelector('button[type="submit"]')?.textContent.trim()||'';
          const target=/^\/my\/play_history\/([1-9]\d*)(?:\?|$)/.exec(value);
          if(target)return {url,id:target[1],form};
        }
      }catch{}
      return null;
    }
    function resolve(row){
      const existing=row.querySelector('.ph-delete-form form,:scope > footer > form[action^="/my/play_history/"][data-async-remove="article"]');
      const explicit=row.dataset.playHistoryId||row.querySelector('[data-play-history-id]')?.dataset.playHistoryId;
      if(existing){
        const action=nativeAction(existing);
        return action && (!explicit || action.id===explicit)?action:null;
      }
      if(!/^[1-9]\d*$/.test(explicit||'') || !document.querySelector('meta[name="csrf-token"]')?.content)return null;
      const standard=[...document.querySelectorAll('.play-history-row .ph-delete-form form')].map(nativeAction).find(a=>a && a.url.pathname==='/my/play_history/'+a.id && a.id!==explicit);
      if(!standard)return null;
      const url=new URL('/my/play_history/'+explicit,location.href);
      const query=new URL(location.href).searchParams;
      for(const k of ['movie_id','tab','page'])if(query.has(k))url.searchParams.set(k,query.get(k));
      return {id:explicit,url};
    }
    function enhance(row){
      if(!page())return;
      const button=row.querySelector(':scope > footer > form[action^="/my/play_history/"][data-async-remove="article"] > button[disabled],.ph-delete-btn:disabled,.ph-delete-btn[disabled],.ph-delete-btn[aria-disabled="true"],.ph-delete-btn.disabled,.ph-delete-btn.is-disabled,.ph-delete-btn--disabled');
      if(!button || button.hasAttribute('data-tta-delete') || !resolve(row))return;
      const replacement=node('button','ph-delete-btn');
      replacement.append(node('i','bi bi-trash'));
      replacement.setAttribute('data-tta-delete','');
      replacement.title='このプレイ履歴の削除を確認';
      replacement.setAttribute('aria-label',replacement.title);
      replacement.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        if(!page() || !row.isConnected || !row.contains(replacement))return;
        const action=resolve(row);
        if(!action)return;
        const label=['.play-history-title,a[href^="/my/play_history?movie_id="]','.ph-date,div:has(a[title="リプレイ"]) > span','[title="スコア"]'].map(s=>row.querySelector(s)?.textContent.trim()).filter(Boolean).join('　');
        if(!window.confirm('このプレイ履歴を削除しますか？\n'+label+'\n履歴ID：'+action.id+'\nリプレイやランキングの記録も失われる可能性があります。元に戻せません。'))return;
        if(action.form){action.form.requestSubmit();return;}
        const token=document.querySelector('meta[name="csrf-token"]')?.content;
        if(!token)return;
        const form=node('form');form.hidden=true;form.method='post';form.action=action.url.href;
        for(const [name,value] of [['_method','delete'],['authenticity_token',token]]){
          const field=node('input');field.type='hidden';field.name=name;field.value=value;form.append(field);
        }
        row.append(form);form.requestSubmit();setTimeout(()=>form.remove(),1000);
      });
      button.replaceWith(replacement);
    }
    const scan=()=>{if(page())document.querySelectorAll(rowSelector).forEach(enhance);};
    const mount=()=>{
      scan();
      new MutationObserver(changes=>{
        if(page() && changes.some(c=>[...c.addedNodes].some(n=>n.nodeType===1 && (n.matches(rowSelector+',.ph-delete-form,.ph-delete-btn[disabled]') || n.querySelector(rowSelector)))))scan();
      }).observe(document.documentElement,{subtree:true,childList:true});
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
    document.addEventListener('turbo:load',scan);
  }

  function stageGeometry(available,natural,scale,visible,options=opt){
    const gap=options.boardGap, minBoard=options.boardMin;
    const side=visible && available>=minBoard+gap+360;
    const limit=side?available-gap-minBoard:available;
    const width=Math.max(1,Math.min(Math.round(natural*scale/100),Math.floor(limit)));
    return {width,zoom:width/natural,side,board:side?available-width-gap:0,gap};
  }
  const layoutSampleKey='tt-assist-stage-metrics';
  let lastStage;
  function noteStage(available,natural,ratio,root){
    if(!(natural>100 && ratio>.2 && ratio<1.4))return;
    const width=document.documentElement.clientWidth||window.innerWidth;
    const info={available,natural,ratio,width,collapsed:document.body.matches('.sidebar-collapsed,.is-sidebar-collapsed')};
    const elem=root.querySelector('.battle-typing-ui,.typing-main');
    if(elem){
      for(const [key,selector] of [['main','.typing-main'],['sub','.typing-sub'],['lyric','.typing-lyric'],['next','.typing-next-lyric']]){
        const row=root.querySelector(selector);
        if(row){
          const css=getComputedStyle(row);
          info[key]=[parseFloat(css.fontSize)||0,parseFloat(css.lineHeight)||0];
        }
      }
    }
    const serialized=JSON.stringify(info);
    if(lastStage!==serialized){lastStage=serialized;try{sessionStorage.setItem(layoutSampleKey,serialized);}catch{}}
  }
  function sampleGeometry(){
    const width=document.documentElement.clientWidth||window.innerWidth||1280;
    const main=document.querySelector('.main,main');
    let saved;
    try{saved=JSON.parse(lastStage||sessionStorage.getItem(layoutSampleKey)||'null');}catch{}
    if(saved && saved.width===width && saved.collapsed===document.body.matches('.sidebar-collapsed,.is-sidebar-collapsed') &&
       saved.available>=160 && saved.available<=width && saved.natural>100 && saved.ratio>.2 && saved.ratio<1.4)return {...saved,measured:true};
    const css=main&&getComputedStyle(main);
    const rect=main?.getBoundingClientRect();
    const measured=Math.floor(Math.min(width,rect?.right||width)-Math.max(0,rect?.left||0)-(parseFloat(css?.paddingLeft)||0)-(parseFloat(css?.paddingRight)||0))-8;
    const available=measured>240?measured:Math.max(240,width-32);
    return {available,natural:Math.min(available,720),ratio:9/16,measured:false};
  }
  function localWords(){
    try{return JSON.parse(localStorage.getItem('typing_settings')||'{}')||{};}catch{return {};}
  }
  function activeWords(){
    try{
      const page=typeof unsafeWindow!=='undefined'?unsafeWindow:window;
      for(const key of ['tp-set','typing--settings','typing-settings',...battleGames,...soloGames]){
        const el=document.querySelector('[data-controller~="'+key+'"]');
        const ctl=el && page.Stimulus?.getControllerForElementAndIdentifier(el,key);
        const options=(ctl?.settingsController||ctl)?.getSettings?.();
        if(options && Object.keys(options).length)return options;
      }
    }catch{}
    return null;
  }
  async function readWordSettings(){
    const current=activeWords();
    if(current)return current;
    const data=localWords();
    try{
      const res=await fetch('/api/typing_settings',{credentials:'same-origin',mode:'same-origin',headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}});
      if(!res.ok)return data;
      const {effect_settings:e,input_settings:i}=await res.json();
      for(const [source,fields] of [[e,{scrollDisplay:'scroll_mode',romaScrollChars:'roma_scroll_length',kanaScrollChars:'kana_scroll_length'}],
        [i,{romaFontSize:'roma_font_size',kanaFontSize:'kana_font_size',romaLetterSpacing:'roma_letter_spacing',kanaLetterSpacing:'kana_letter_spacing'}]]){
        for(const [key,name] of Object.entries(fields))if(source?.[name]!=null)data[key]=source[name];
      }
    }catch{}
    return data;
  }
  function wordTail(text,roma,settings){
    if(!settings?.scrollDisplay)return text;
    const count=Number(roma?settings.romaScrollChars:settings.kanaScrollChars);
    return text.slice(-(Number.isInteger(count)&&count>0?count:roma?16:10));
  }
  function followTyping(row){
    if(!row?.clientWidth)return;
    const prefix=row.querySelector('.typed,.tt-ghost-typed,.tt-bp-kana-done,:is([data-bt-play-target~="typedSub"],[data-battle-play-target~="typedSub"]),:is([data-bt-play-target~="typedText"],[data-battle-play-target~="typedText"])');
    const cursor=row.querySelector('[data-bt-play-target~="currentChar"],.current,.tt-ghost-current,.tt-bp-kana-current');
    if(!prefix && !cursor)return;
    const at=prefix?.offsetWidth??cursor?.offsetLeft??0;
    const x=row.scrollWidth>row.clientWidth?Math.max(0,at-row.clientWidth/3):0;
    if(Math.abs(row.scrollLeft-x)>.5)row.scrollLeft=x;
  }
  function nextLabel(speed){
    const prefix=node('span','tta-next-speed-value',speed.trim());
    prefix.style.cssText='display:inline-block;min-width:calc(6ch + 3em);flex:none;margin:0!important;padding:0!important;text-indent:0!important;text-align:left!important;letter-spacing:normal;font-variant-numeric:tabular-nums;font-feature-settings:"tnum";white-space:nowrap';
    return [prefix,node('span','tta-next-prefix',' NEXT : ')];
  }

  function node(tag,cls='',text=''){
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text)n.textContent=text;
    if(tag==='button')n.type='button';
    return n;
  }
  function btn(label,handler,cls=''){
    const b=node('button',cls,label);
    b.addEventListener('click',handler);
    return b;
  }
  const creationButton='button[data-key="creation"],button[data-key="vocab_creation"]';
  const creationSection='[data-section="creation"]';
  const sidebarRoot='.sidebar,[data-sidebar-target~="sidebar"],[data-controller~="sidebar"]';
  let assistNav=null,hubPaused=false;
  function createAssistMenu(){
    const nav=node('section','tta-nav');
    nav.setAttribute('data-turbo-temporary','');
    const heading=node('button','tta-head');
    heading.dataset.ttaMenu='main';
    heading.title='TypingTubeアシスト';
    heading.setAttribute('aria-label',heading.title);
    const arrow=node('i','bi bi-chevron-down sidebar-section-chevron');
    heading.append(node('i','bi bi-sliders'),node('span','',heading.title),arrow);
    const list=node('div','tta-sub');
    list.dataset.ttaSection='main';
    function expand(open){
      heading.setAttribute('aria-expanded',String(open));
      arrow.classList.toggle('sidebar-section-chevron-up',open);
      list.classList.toggle('is-hidden',!open);
      list.hidden=!open;
    }
    expand(GM_getValue('tt-assist-nav-open',true)!==false);
    heading.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      if(document.body.classList.contains('sidebar-collapsed')){openSettings(heading);return;}
      expand(list.hidden);GM_setValue('tt-assist-nav-open',!list.hidden);
    });
    function action(label,icon,cls){
      const a=node('button','sidebar-item '+cls);
      a.title=label;
      a.setAttribute('aria-label',label);a.setAttribute('aria-haspopup','dialog');
      a.append(node('i','bi bi-'+icon),node('span','',label));list.append(a);
      return a;
    }
    if(opt.enabled && opt.editor)action('拡張プレイリストを編集','music-note-list','tt-pl-editor-link');
    const setting=action('設定・プレビュー','gear','tta-config');
    setting.addEventListener('click',()=>openSettings(setting));
    nav.append(heading,list);
    return nav;
  }
  function assistAnchor(){
    const vocab=document.body.classList.contains('is-nav-mode-vocab');
    for(const key of vocab?['vocab_creation','creation']:['creation','vocab_creation']){
      const heading=document.querySelector('[data-layout-part="sidebar"] nav.sn > button[data-key="'+key+'"]');
      if(heading)return heading.parentElement;
    }
    let fallback=null;
    for(const selector of [creationButton,creationSection]){
      for(const target of document.querySelectorAll(selector)){
        const parent=target.parentElement;
        let root=parent?.closest('.sn') || parent?.closest(sidebarRoot);
        if(!root || root.matches('body,html'))continue;
        const inside=root.closest('[data-section]');
        if(inside)root=inside.parentElement?.closest('.sn')||inside.parentElement?.closest(sidebarRoot);
        if(!root || root.matches('body,html'))continue;
        if(root.matches('nav.sn') && target.parentElement===root && root.closest('[data-layout-part="sidebar"]'))return root;
        let anchor=target;
        while(anchor.parentElement!==root)anchor=anchor.parentElement;
        if(!root.closest('[hidden],[inert],[aria-hidden="true"],.is-hidden') && root.getClientRects().length)return anchor;
        fallback??=anchor;
      }
      if(fallback)return fallback;
    }
    return null;
  }
  function mountAssist(){
    if(hubPaused || !document.body)return;
    const anchor=assistAnchor();
    for(const copy of document.querySelectorAll('.tta-nav')){
      if(copy!==assistNav)copy.remove();
    }
    for(const link of document.querySelectorAll('[data-section="creation"] .tt-pl-editor-link'))link.remove();
    if(!anchor){assistNav?.remove();return;}
    assistNav??=createAssistMenu();
    if(assistNav.nextElementSibling!==anchor)anchor.before(assistNav);
  }
  function startHub(){
    hubPaused=false;
    if(!document.body)return;
    if(!document.getElementById('tta-sidebar-style')){
      const style=node('style');
      style.id='tta-sidebar-style';
      style.textContent=`
        .tta-nav{display:block;margin:6px 0;min-width:0;text-transform:none;color:var(--sidebar-color,inherit);letter-spacing:normal}
        .tta-nav button{font-family:inherit;text-align:left;color:inherit;cursor:pointer;border:0;background:transparent;display:flex;align-items:center;gap:.55rem;width:100%;padding:.57rem .8rem;line-height:1.4}
        .tta-nav .tta-head{color:var(--text-primary,inherit);font-size:.91rem;font-weight:700}
        .tta-nav .tta-head i:first-child{color:var(--accent,#f68c39)}
        .tta-nav .tta-head i:last-child{margin-inline-start:auto;font-size:.72em}
        .tta-nav .tta-sub[hidden]{display:none!important}
        .tta-nav .tta-sub button{font-size:.85rem;padding-left:1.35rem;border-radius:7px}
        .tta-nav button:hover,.tta-nav button:focus-visible{background:color-mix(in srgb,currentColor 9%,transparent)}
        .sidebar-collapsed .tta-nav span,.sidebar-collapsed .tta-nav .tta-head i:last-child{display:none}
        .sidebar-collapsed .tta-nav button{justify-content:center;padding-inline:0}
        dialog#tta-dialog{position:fixed;inset:0;margin:auto;padding:0;border:1px solid #46464d;border-radius:16px;background:#19191d;color:#f4f4f6;width:min(1240px,96vw);height:min(806px,93dvh);max-width:96vw;max-height:93dvh;box-sizing:border-box;overflow:hidden;box-shadow:0 20px 90px #0007}
        dialog#tta-dialog::backdrop{background:#09090eb8}
        html:has(dialog#tta-dialog[open]){overflow:hidden}
      `;
      (document.head||document.documentElement).append(style);
    }
    mountAssist();
  }
  let activeDialog=null;
  function initHub(){
    startHub();
    let pending=false;
    const watch=[creationButton,creationSection,'.tta-nav'].join(',');
    const modeWatch=new MutationObserver(scheduleMount);
    function watchMode(){
      modeWatch.disconnect();
      if(document.body)modeWatch.observe(document.body,{attributes:true,attributeFilter:['class']});
    }
    watchMode();
    document.addEventListener('turbo:render',watchMode);
    document.addEventListener('turbo:load',watchMode);
    function scheduleMount(){
      if(hubPaused || pending)return;
      pending=true;requestAnimationFrame(()=>{pending=false;mountAssist();});
    }
    new MutationObserver(changes=>{
      if(pending || hubPaused)return;
      for(const change of changes){
        if(change.type==='attributes'){
          if(change.oldValue==='creation' || change.target.matches(watch)){scheduleMount();return;}
          continue;
        }
        if([...change.addedNodes,...change.removedNodes].some(n=>n.nodeType===1 && (n.matches(watch)||n.querySelector(watch)))){
          scheduleMount();return;
        }
      }
    }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-key','data-section']});
    window.addEventListener('resize',scheduleMount);
    for(const e of ['turbo:load','turbo:render'])document.addEventListener(e,startHub);
    for(const e of ['turbo:before-cache','turbo:before-render'])document.addEventListener(e,()=>{
      hubPaused=true;
      activeDialog?.(false);
      document.querySelectorAll('.tta-nav').forEach(n=>n.remove());
    });
    window.addEventListener('pagehide',()=>activeDialog?.(false));
    window.addEventListener('pageshow',startHub);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHub,{once:true});else initHub();

  function openSettings(trigger){
    if(activeDialog || document.getElementById('tta-dialog'))return;
    const dialog=node('dialog');
    dialog.id='tta-dialog';
    dialog.setAttribute('aria-label','TypingTubeアシストの設定');
    dialog.setAttribute('data-turbo-temporary','');
    const ui=node('div');
    ui.style.height='100%';
    dialog.append(ui);
    const root=ui.attachShadow({mode:'open'});
    const style=node('style','',`
:host{color-scheme:dark;--accent:#ff9b50;--line:#35353b;--muted:#b5b5be;--bg:#19191d;font:14px/1.5 system-ui,"Yu Gothic UI",sans-serif;letter-spacing:normal}
*{box-sizing:border-box} [hidden]{display:none!important}
button,select,input{font:inherit;color:inherit;accent-color:var(--accent)}
button,select{cursor:pointer}
button,input:not([type=checkbox],[type=range]),select{background:#29292f;border:1px solid #43434b;border-radius:7px;padding:7px 10px;min-width:0}
button:hover:not(:disabled){background:#3c3c44}
button:disabled,input:disabled{opacity:.45;cursor:default}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wrap{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
header,footer,.bar,.line,.sideButton,.switch,.value{display:flex;align-items:center;gap:10px}
header,footer{padding:14px 20px;flex-wrap:wrap}
header{border-bottom:1px solid var(--line)}
h1,h2,h3,p{margin:0}h1{font-size:1.1rem;letter-spacing:.01em} h1 span{color:var(--accent)}
h2{font-size:1.04rem}h3{font-size:14px}
.flex{flex:1;min-width:0}
.small,small{display:block;color:var(--muted);font-size:12px;font-weight:400}
.close{font-size:22px;border:none;background:none;padding:0 7px}
.body{display:grid;grid-template-columns:184px minmax(315px,1.08fr) minmax(305px,1fr);min-height:0}
nav,.fields,.sample{min-height:0;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
nav{padding:16px 10px;border-right:1px solid var(--line);background:#161619}
nav input{width:100%;margin-bottom:12px}
.sideButton{justify-content:space-between;width:100%;background:transparent;border-color:transparent;margin:3px 0;text-align:left;font-size:13px;color:#d0d0d7;padding:10px}
.sideButton[aria-pressed=true],.seg button[aria-pressed=true]{color:#ffb37a;background:#382a22;border-color:#764420;font-weight:650}
.sideButton small{font-size:11px;font-variant-numeric:tabular-nums}
.fields{padding:0 19px 15px} .title{position:sticky;top:0;z-index:2;background:var(--bg);padding:16px 0 11px;border-bottom:1px solid var(--line)}
.line{justify-content:space-between;padding:13px 1px;gap:14px;border-bottom:1px solid #313137}
.line label{cursor:pointer;overflow-wrap:anywhere}
.line small{margin-top:4px}
.line[data-inactive]{color:#aaaab3}
.switch{position:relative;flex:none}
input[type=checkbox]{appearance:none;margin:0;cursor:pointer;background:#51515b;border:0;border-radius:20px;width:37px;height:21px;position:relative;flex:none}
input[type=checkbox]:before{content:"";position:absolute;left:3px;top:3px;height:15px;width:15px;background:#f5f5f6;border-radius:50%}
input[type=checkbox]:checked{background:#f88530}input[type=checkbox]:checked:before{left:19px;background:#241709}
.value{justify-content:flex-end;flex-wrap:wrap;gap:5px}
.value input[type=number]{width:79px;padding:5px 3px 5px 7px;text-align:right;font-variant-numeric:tabular-nums}
.value button{padding:5px 8px;font-size:12px}
.value select{max-width:145px}
.sample{border-left:1px solid var(--line);padding:16px;background:#151518}
.bar{justify-content:space-between;flex-wrap:wrap}
.seg{display:flex;gap:5px;flex-wrap:wrap;margin:12px 0}
.seg button{padding:5px 8px;font-size:12px}
.tta-loupe{display:inline-flex;align-items:center;gap:7px;font-size:12px;color:var(--muted)}
.tta-loupe select{font-size:12px;padding:4px 7px}
.tta-preview-surface{position:relative;isolation:isolate;min-width:0}
.tta-zoomable{cursor:crosshair}
.tta-lens{position:absolute;z-index:2;pointer-events:none;user-select:none;overflow:hidden;border-radius:11px;background:#101014;box-shadow:0 0 0 2px var(--accent),0 6px 20px #0009}
.tta-lens>.screen{position:absolute;top:0;left:0;transform-origin:0 0;margin:0;max-width:none}
.screen{width:100%;min-height:180px;background:#101014;border:1px solid #38383c;border-radius:10px;overflow:hidden;padding:10px;color:#efeff2}
.video{background:linear-gradient(130deg,#39313d,#252634 64%,#303547);aspect-ratio:16/9;display:grid;place-items:center;font-weight:700;color:#efcbc0;border-radius:5px;letter-spacing:.12em;font-size:11px}
.video i{display:block;text-align:center;color:#ffb681;font:22px/1.55 system-ui}
.screen .score{padding:7px;background:#212127;border:1px solid var(--line);border-radius:6px;min-width:0;overflow:hidden}
.points{display:grid;grid-template-columns:1fr auto auto;gap:2px;align-items:center;line-height:1.55;padding:4px 0;border-bottom:1px solid #fff1;font-size:10px;font-variant-numeric:tabular-nums}
.points span{overflow:hidden;white-space:nowrap}
.points span:nth-child(3n){text-align:center}
.points b{color:#ffad6d}
.play{background:#242329;border:1px solid #ffffff1f;border-radius:5px;padding:8px;overflow:hidden;margin-top:6px}
.play .roma,.play .kana{white-space:pre;overflow:hidden;line-height:1.5}
.typed{color:#ff9042}.current{background:#ff9b50;color:#170d06}
.lyric{font-size:13px;font-weight:600;overflow:hidden;white-space:nowrap;line-height:2}
.progress{height:4px;margin-top:6px;background:#44434a;border-radius:5px;overflow:hidden}.progress b{display:block;height:100%;background:#2db4c5}
.room{display:flex;gap:7px;align-items:flex-start;font-size:12px}.card{border:1px solid #393941;background:#212126;border-radius:6px;padding:9px;min-width:0;overflow-wrap:anywhere}
.msg{padding:8px 0;border-bottom:1px solid #ffffff14;overflow-wrap:anywhere}
.user{font-weight:700;border-radius:12px;display:inline-block;padding:0 4px}
.pill{color:#ffb77c;border-radius:5px;background:#4a301f;display:inline-block;padding:3px 7px;margin:2px 3px 2px 0;font-size:12px}
.sample p{margin:10px 0}
.sample input[type=range]{width:100%;margin:9px 0}
footer{border-top:1px solid var(--line);background:#1c1c21}
.primary,.primary:hover:not(:disabled){color:#221306;background:#ff9b50;border-color:#ff9b50;font-weight:700}
.status{font-size:12px;color:#ffbe86}
@media(max-width:1000px){.body{grid-template-columns:162px minmax(0,1fr)}nav{grid-row:1/3}.sample{grid-column:2;border-top:1px solid var(--line);max-height:36dvh}.fields{min-height:23dvh}.body{grid-template-rows:1fr auto}}
@media(max-width:680px){.body{display:flex;flex-direction:column;overflow:auto}.fields,.sample{overflow:visible;min-height:auto;max-height:none}.sample{order:1}.fields{order:2}.tta-preview-surface{max-width:440px;margin:auto}nav{display:flex;min-height:52px;gap:6px;align-items:center;padding:6px;overflow-x:auto}nav input{max-width:140px;flex:none;margin:0}.sideButton{width:auto;flex:none;padding:6px}header,footer{padding:9px 12px;gap:6px}header h1{font-size:14px}header .switch{font-size:12px}footer .status{flex-basis:100%}.title{position:static}.line{flex-wrap:wrap}.sample{padding:10px 14px}}
`);
    const wrap=node('div','wrap');
    root.append(style,wrap);
    const {fields,groups}=TTA;
    const initial=TTA.snapshot(),draft={...initial};
    let category=groups[0],pane='battle',scene='通常',progress=37,timer=0;
    const refs=new Map(),links=new Map();
    const search=node('input');search.type='search';search.placeholder='設定を検索';search.setAttribute('aria-label',search.placeholder);
    const nav=node('nav'),body=node('div','body'),header=node('header'),footer=node('footer'),content=node('div','fields'),sample=node('aside','sample');
    const title=node('h1','flex','TypingTubeアシスト ');
    title.append(node('span','','設定'),node('small','','本体 v'+TT_RELEASE.version));
    const master=node('label','switch','機能を使う'),power=node('input');
    power.type='checkbox';power.setAttribute('role','switch');master.append(power);
    const close=btn('×',()=>dismiss(),'close');close.setAttribute('aria-label','閉じる');
    const github=node('a','repo','GitHub ↗');
    github.href='https://github.com/takesann55/typingtube-ranking-data';
    github.target='_blank';github.rel='noopener noreferrer';github.style.color='#ffb876';
    header.append(title,github,btn('更新内容',showRelease),master,close);
    nav.append(search);
    const info=node('div','flex status');info.setAttribute('role','status');
    const defaults=btn('初期値に戻す',()=>{
      if(!confirm('表示と機能の設定を初期値に戻しますか？ 保存するまで反映されません。登録曲やユーザー一覧は残ります。'))return;
      for(const f of fields.values())draft[f.key]=f.initial;
      draw();
    });
    const later=btn('保存して閉じる',()=>commit(false));
    const now=btn('保存して再読み込み',()=>commit(true),'primary');
    footer.append(defaults,info,later,now);
    body.append(nav,content,sample);wrap.append(header,body,footer);
    function dirty(){return [...fields.keys()].some(key=>initial[key]!==draft[key]);}
    function dispose(restore=true){
      hideLens();clearInterval(timer);
      if(!dialog.isConnected)return;
      activeDialog=null;
      if(dialog.open)dialog.close();
      dialog.remove();
      if(restore && trigger.isConnected)trigger.focus({preventScroll:true});
    }
    function dismiss(){if(!dirty() || confirm('変更を保存せずに閉じますか？'))dispose();}
    function commit(reload){
      for(const [key,ref] of refs){
        if(!ref.disabled && ref.checkValidity && !ref.checkValidity()){
          ref.reportValidity();return;
        }
      }
      try{TTA.save(initial,draft);}
      catch{info.textContent='保存できませんでした。もう一度お試しください。';return;}
      dispose();
      if(reload)location.reload();
    }
    const matches=(s,q)=>s.normalize('NFKC').toLowerCase().includes(q);
    function draw(){
      const q=search.value.trim().normalize('NFKC').toLowerCase();
      const oldContent=content.scrollTop;
      refs.clear();content.replaceChildren();
      for(const g of groups){
        if(!q && g!==category)continue;
        const rows=g.rows.filter(r=>!q||matches([r.label,r.hint,g.name,...(r.choices||[])].join(' '),q));
        if(!rows.length)continue;
        const section=node('section');
        section.append(node('h2','title',g.name));
        for(const r of rows){
          const row=node('div','line'),area=node('div','flex'),label=node('label','',r.label);
          const field=node(r.type==='select'?'select':'input');
          field.id='tta-'+r.key;field.dataset.option=r.key;label.htmlFor=field.id;area.append(label);
          if(r.hint)area.append(node('small','',r.hint));
          const controls=node('div','value');
          if(r.type==='switch'){
            field.type='checkbox';field.setAttribute('role','switch');field.checked=draft[r.key];
          }else if(r.type==='select'){
            for(const v of r.choices)field.append(new Option(v,v));field.value=draft[r.key];
          }else{
            field.type='number';field.min=r.min;field.max=r.max;field.step=r.step;
            field.required=r.initial!==null;field.placeholder='標準';field.value=draft[r.key]??'';
            field.title=r.min+' ～ '+r.max+r.unit+(r.initial===null?'（空欄で標準）':'');
          }
          controls.append(field);
          if(r.unit)controls.append(node('small','',r.unit));
          if(r.initial===null)controls.append(btn('標準',()=>{field.value='';edit();}));
          if(r.tone)controls.append(btn('試聴',()=>TTA.previewTone?.(r.tone,draft[r.key]),'audition'));
          function edit(){
            if(r.type==='number' && field.checkValidity && !field.checkValidity()){
              info.textContent=r.label+'：'+field.title;return;
            }
            draft[r.key]=r.type==='switch'?field.checked:r.type==='number'?field.value===''?null:Number(field.value):field.value;
            if(q && pane!==g.view){pane=g.view;renderSample();}
            sync();
          }
          field.addEventListener(r.type==='number'?'input':'change',edit);
          if(r.type==='number')field.addEventListener('blur',()=>{
            if(field.checkValidity && !field.checkValidity()){field.value=draft[r.key]??'';sync();}
          });
          row.append(area,controls);refs.set(r.key,field);section.append(row);
        }
        content.append(section);
      }
      if(!content.firstChild)content.append(node('p','title','一致する設定はありません。'));
      content.scrollTop=q?0:oldContent;
      sync();
    }
    function available(f){
      if(!draft.enabled)return false;
      if(f.key==='auto' && !draft.random)return false;
      return !f.requires || draft[f.requires] && available(fields.get(f.requires));
    }
    function sync(){
      power.checked=draft.enabled;
      for(const [key,field] of refs){
        const r=fields.get(key),inactive=!available(r);
        const row=field.closest('.line');
        field.disabled=inactive;row.toggleAttribute('data-inactive',inactive);
        for(const b of row.querySelectorAll('button'))b.disabled=inactive || (b.classList.contains('audition')&&!draft[key]);
        const dependency=r.key==='auto' && !draft.random?'random':r.requires;
        row.title=inactive && dependency && draft.enabled?'「'+fields.get(dependency).label+'」をオンにしてください':'';
      }
      for(const [g,link] of links){
        const rows=g.rows.filter(r=>r.type==='switch');
        link.querySelector('small').textContent=rows.filter(r=>draft[r.key]&&available(r)).length+'/'+rows.length;
        link.setAttribute('aria-pressed',String(!search.value.trim() && category===g));
      }
      info.textContent=!draft.enabled?'全機能を停止します。設定の入口とデータは残ります。':dirty()?'変更あり ・ 再読み込み後に反映':'設定の変更は保存後の再読み込みで反映されます。';
      paint();
    }
    for(const g of groups){
      const link=btn(g.name,()=>{category=g;search.value='';pane=g.view;renderSample();draw();content.scrollTop=0;},'sideButton');
      link.append(node('small'));links.set(g,link);nav.append(link);
    }
    power.addEventListener('change',()=>{draft.enabled=power.checked;sync();});
    search.addEventListener('input',draw);
    dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
    dialog.addEventListener('close',()=>dispose());
    for(const e of ['keydown','keyup','keypress'])dialog.addEventListener(e,event=>event.stopPropagation());
    dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();});

    const screen=node('div','screen'),text=node('p','small'),controls=node('div','seg');
    const surface=node('div','tta-preview-surface'),lens=node('div','tta-lens');
    const heading=node('div','bar'),loupe=node('label','tta-loupe','ルーペ');
    const zoomSelect=node('select');
    zoomSelect.setAttribute('aria-label','プレビューの拡大倍率');
    for(const [value,label] of [['auto','自動'],['2','2倍'],['3','3倍'],['4','4倍'],['6','6倍'],['off','なし']]){
      const option=node('option','',label);
      option.value=value;zoomSelect.append(option);
    }
    zoomSelect.value='auto';
    loupe.append(zoomSelect);
    heading.append(node('h3','','プレビュー'),loupe);
    lens.hidden=true;
    lens.setAttribute('aria-hidden','true');
    lens.setAttribute('inert','');
    surface.append(screen,lens);
    let point=null,lensFrame=0,changed=true,previewScale=1;
    function hideLens(){
      if(lensFrame)cancelAnimationFrame(lensFrame);
      lensFrame=0;point=null;changed=true;
      lens.hidden=true;lens.replaceChildren();
    }
    function showLens(){
      lensFrame=0;
      if(!point || !dialog.open || zoomSelect.value==='off')return hideLens();
      const rect=screen.getBoundingClientRect(),w=rect.width,h=rect.height;
      const x=point.x-rect.left,y=point.y-rect.top;
      if(!w || !h || x<0 || x>=w || y<0 || y>=h)return hideLens();
      const factor=zoomSelect.value==='auto'?Math.min(8,Math.max(2,1.15/previewScale)):Number(zoomSelect.value);
      const width=Math.min(328,w*.83),height=Math.min(148,h*.73);
      const left=Math.min(w-width,Math.max(0,x-width/2)),top=Math.min(h-height,Math.max(0,y-height/2));
      Object.assign(lens.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'});
      lens.hidden=false;
      if(changed || !lens.firstElementChild){
        const copy=screen.cloneNode(true);
        copy.style.width=w+'px';copy.style.height=h+'px';
        lens.replaceChildren(copy);
        const lines=copy.querySelectorAll('.roma,.kana,.lyric');
        screen.querySelectorAll('.roma,.kana,.lyric').forEach((line,i)=>{
          if(line.scrollLeft)lines[i].scrollLeft=line.scrollLeft;
        });
        changed=false;
      }
      lens.firstElementChild.style.transform='translate('+(x-left-x*factor)+'px,'+(y-top-y*factor)+'px) scale('+factor+')';
    }
    function queueLens(){
      if(point && !lensFrame)lensFrame=requestAnimationFrame(showLens);
    }
    function aim(e){
      if(e.pointerType==='touch' || zoomSelect.value==='off')return;
      point={x:e.clientX,y:e.clientY};queueLens();
    }
    for(const name of ['pointerenter','pointermove'])screen.addEventListener(name,aim);
    for(const name of ['pointerleave','pointercancel'])screen.addEventListener(name,hideLens);
    sample.addEventListener('scroll',hideLens,{passive:true});
    body.addEventListener('scroll',hideLens,{passive:true});
    zoomSelect.addEventListener('change',()=>{
      hideLens();screen.classList.toggle('tta-zoomable',zoomSelect.value!=='off');
    });
    screen.classList.add('tta-zoomable');

    let mode='ローマ字',slider;
    let words=activeWords()||localWords();
    if(opt.enabled)readWordSettings().then(settings=>{words=settings;if(dialog.open && pane==='battle')paint();});
    function renderSample(){
      clearInterval(timer);timer=0;
      const tabs=node('div','seg');
      for(const [key,name] of [['battle','対戦'],['lobby','ロビー'],['playlist','選曲'],['other','検索・ライブ']]){
        const tab=btn(name,()=>{pane=key;renderSample();paint();});
        tab.setAttribute('aria-pressed',String(key===pane));tabs.append(tab);
      }
      hideLens();
      sample.replaceChildren(heading,tabs);
      if(pane==='battle'){
        controls.replaceChildren();
        for(const name of ['通常','長い行','かなのみ','空白・間奏']){
          const b=btn(name,()=>{scene=name;paint();});
          controls.append(b);
        }
        sample.append(controls);
      }
      sample.append(surface);
      if(pane==='battle'){
        slider=node('input');slider.type='range';slider.min=0;slider.max=100;slider.value=progress;slider.setAttribute('aria-label','打鍵位置');
        slider.addEventListener('input',()=>{progress=Number(slider.value);paint();});
        const line=node('div','bar'),run=btn('自動再生',()=>{
          if(timer){clearInterval(timer);timer=0;run.textContent='自動再生';return;}
          run.textContent='一時停止';
          timer=setInterval(()=>{progress=(progress+2)%102;slider.value=progress;paint();},120);
        });
        const toggle=btn(mode+'表示',()=>{mode=mode==='ローマ字'?'かな':'ローマ字';toggle.textContent=mode+'表示';paint();});
        line.append(run,toggle);sample.append(slider,line);
      }
      sample.append(text,node('p','small','サンプル表示です。ルーム作成・曲の提案・購入・スコア送信は行いません。'));
    }
    function paint(){
      const p=draft,on=k=>p.enabled&&p[k];
      const card=s=>node('div','card',s);
      const pill=s=>node('span','pill',s);
      changed=true;previewScale=1;
      screen.replaceChildren();
      if(pane==='lobby'){
        const rooms=card('ルーム一覧');
        if(on('songPresets')||on('wordPresets'))rooms.append(node('div'),pill('プリセット'));
        for(const v of ['夜の練習室','みんなで対戦'])rooms.append(node('div','msg',v));
        const chat=card('全体チャット'),row=node('div',on('lobby')?'room':'');
        if(on('lobby')){rooms.style.width=p.lobbyWidth+'%';chat.classList.add('flex');}
        if(!on('lobby')||on('openChat')){
          for(const [i,name,body] of [[0,'あお','よろしくお願いします！'],[1,'月子','次の曲を選びました'],[2,'サンプル','ブロック対象の発言']]){
            if(i===2 && on('block'))continue;
            const msg=node('div','msg'),user=node('span','user',name+(!i&&on('nick')?'/あおさん':'')+(!i&&on('star')?'★':''));
            if(on('color')){user.style.background=['#b8efd6','#f6c6e1','#c9daf8'][i];user.style.color='#222';}
            if(on('tooltip'))user.title=name+'　ID: '+(100+i);
            if(on('lobby')&&on('chatGrid')){msg.style.fontSize=p.chatSize+'px';msg.style.lineHeight='1.55';}
            const message=node('span','',' : '+body+(i===1?' ttps://typing-tube.net/ ':' '));
            if(on('linkify'))linkComment(message);
            msg.append(user,message,node('span','','18:03'+(on('kebab')?' ⋮':'')));
            if(!i&&!on('hideReactions'))msg.append(pill('♥ 2'));
            chat.append(msg);
          }
          chat.append(node('div','small','メッセージを入力… '+(on('lists')?' … ':'')+' 送信'));
        }else chat.append(node('div','small','折りたたみ中'));
        row.append(rooms,chat);screen.append(row);
        text.textContent=on('lobby')?'ルーム一覧 '+p.lobbyWidth+'% ・ 右側に全体チャット':'標準の配置を使用';
      }else if(pane==='playlist'){
        screen.append(pill('曲を検索'),pill('あとでプレイ'));
        if(on('roomList')){
          screen.append(pill('拡張プレイリスト'));
          if(p.roomPlayHistory)screen.append(pill('プレイ履歴'));
          const tabs=card('選択'+(p.listSearch?'　検索':'')+(p.importList||p.addId||p.backup||p.restore?'　その他':''));
          if(p.random && p.randomOpen){
            const box=card('曲数  '+p.count+' 曲');
            if(p.propose)box.append(pill(p.auto?'自動で提案':'選曲のみ'));
            box.append(node('small','','選曲範囲　☑ 未分類曲　☐ J-pop'));
            if(p.history)box.append(node('small','','直近の提案から '+p.gap+' 曲を除外'));
            if(p.drawn)box.append(node('small','','選曲結果　夜風のメロディー'));
            tabs.append(box);
          }else if(p.random)tabs.append(pill('選曲ツールを開く'));
          tabs.append(node('p','','▸  J-pop  /  ボカロ'));
          if(p.localFilter)tabs.append(node('small','','この場所の曲を絞り込む'));
          const song=card((p.thumb?'🎵  ':'')+'夜風のメロディー');
          if(p.meta)song.append(node('small','','Lv.5　3:12　35行　1,250打鍵'));
          if(p.propose)song.append(pill('提案'));
          if(p.view)song.append(pill('閲覧 ▾'));
          if(p.picker)song.append(pill('フォルダ ▾'));if(p.removeSong)song.append(pill('削除'));
          tabs.append(song);screen.append(tabs);
        }
        text.textContent=on('roomList')?'自動検索 '+(p.listSearch && p.autoSearch?p.delay+'ms':'OFF')+' ・ '+(p.wide?'最大 '+p.listWidth+'px':'標準幅'):'ルームの拡張タブは非表示';
      }else if(pane==='other'){
        if(on('rank'))screen.append(card('ランキングから曲ID検索　⚙'),node('p','small','最大 '+p.results+'件'+(p.rankDates?' ・ 更新日時あり':'')));
        screen.append(card('人気ランキング　Lv.5'),node('p','small',on('monthly')?'2ページ目も Lv.5':'標準のページ移動'));
        const live=card('リアクション');
        live.append(node('div'),pill('♪　200 Beat'));
        if(on('bulk'))live.append(pill('数量 1  /  上限 '+p.bulkMax));
        if(on('prebuy'))live.append(pill('まとめて事前購入'));
        screen.append(live);text.textContent='表示される追加項目を確認できます。';
      }else{
        for(const b of controls.children)b.setAttribute('aria-pressed',String(b.textContent===scene));
        const sampleSize=sampleGeometry();
        const {available:width,natural,ratio}=sampleSize;
        const geometry=stageGeometry(width,natural,on('sideLayout')?p.scale:100,on('sideLayout'),p);
        const {width:vw,zoom,side:wide,gap}=geometry,vh=vw*ratio;
        const scale=Math.min(1,Math.max(160,screen.clientWidth-22||380)/width);
        previewScale=scale;
        const frame=node('div','tta-frame'),stage=node('div','tta-stage');
        stage.style.cssText='position:relative;transform-origin:top left;width:'+width+'px;transform:scale('+scale+');font-size:16px';
        frame.style.overflow='hidden';
        frame.append(stage);screen.append(frame);
        const video=node('div','video');
        video.style.width=vw+'px';video.style.height=vh+'px';
        const track=node('div','','SAMPLE');track.prepend(node('i','','▶'));video.append(track);
        const board=node('div','score');
        for(const [i,name,pts,miss,combo] of [[1,'自分','98.6',0,153],[2,'あお','96.2',3,89],[3,'月子','90.5',12,6]]){
          const row=node('div','points');
          row.style.gridTemplateColumns='minmax(0,1fr) auto '+(on('alignScore')?p.countWidth+'rem':'auto');
          const err=node('span','',String(miss));
          if(!on('alignScore'))err.style.textAlign='right';
          row.append(node('span','',name),node('b','',(i===1 && on('alignCheer')?'♥ ':'')+pts),err,node('span','','打鍵'),node('span','','連続'),node('span','',String(combo)));
          board.append(row);
        }
        board.style.fontSize='16px';
        for(const el of board.children)el.style.fontSize='14px';
        if(wide){Object.assign(board.style,{position:'absolute',top:'0',left:(vw+gap)+'px',right:'0'});if(!on('fitBoard'))board.style.bottom='0';}
        if(on('fitBoard'))board.style.height=vh+'px';
        stage.append(video);
        const blank=scene==='空白・間奏',long=scene==='長い行',showGhost=on('previous') || category.id==='replay' && on('soloReplay') && (p.mine||p.rankReplay);
        const baseRoma=blank?'':long?'nagaimoziretsudemoasitahetohashiridasou'.repeat(4):'bokuramata';
        const kana=blank?'':long?'ながいもじれつでもあしたへとはしりだそう'.repeat(4):'ぼくらまた';
        const lyric=blank||scene==='かなのみ'?'':long?'長い文字列でも明日へと走り出そう'.repeat(2):'僕らまた';
        const typeLine=(value,isRoma,index)=>{
          const row=node('div',isRoma?'roma':'kana');
          const a=Math.floor(value.length*index/100);
          const nativeSize=isRoma?Number(words.romaFontSize)||17:Number(words.kanaFontSize)||21;
          const nativeSpace=isRoma?words.romaLetterSpacing??2.2:words.kanaLetterSpacing??1;
          row.style.fontSize=(isRoma&&on('customFont')&&p.fontSize!=null?p.fontSize:nativeSize)+'px';
          row.style.letterSpacing=nativeSpace+'px';
          const metrics=sampleSize[isRoma===(mode==='ローマ字')?'main':'sub'];
          if(metrics?.[0] && metrics[1])row.style.lineHeight=String(metrics[1]/metrics[0]);
          if(isRoma && on('customFont')){
            if(p.fontName!=='TypingTube標準')row.style.fontFamily='"'+p.fontName+'",monospace';
            if(p.spacing!==null)row.style.letterSpacing=p.spacing+'px';
            if(p.upper)row.style.textTransform='uppercase';
            row.style.fontVariantLigatures='none';
          }
          if(!on('noWrap')&&!on('stable')&&!on('expandLines')){row.style.whiteSpace='normal';row.style.overflowWrap='anywhere';}
          if(on('stable'))row.style.minHeight='1.5em';
          row.append(node('span','typed',wordTail(value.slice(0,a),isRoma,words)),!on('join')&&a>0?' ':'',node('span','current',value.slice(a,a+1)),value.slice(a+1));
          return row;
        };
        function player(ghost){
          const box=node('div','play'),at=ghost?Math.min(100,progress+14):progress;
          box.style.width=vw/zoom+'px';box.style.zoom=String(zoom);
          box.style.padding='10px 12px';box.style.marginTop='8px';
          if(ghost){
            box.append(node('small','',on('previous')?'前回の自分　98.13':'リプレイ　98.13'));
            if(on('ghostScore'))box.append(node('small','','相手 84.23　あなた 85.40　差 +1.17'));
            if(on('ghostEnd')&&progress===100)box.append(pill('リプレイ対戦結果　差 +1.17'));
          }
          const roma=typeLine(baseRoma,true,at),guide=typeLine(kana,false,at);
          const rows=mode==='ローマ字'?[roma,guide]:[guide,roma];
          box.append(...(ghost&&!on('ghostSub')?rows.slice(0,1):rows));
          if(!ghost){
            const k=node('div','lyric',lyric);if(on('stable'))k.style.minHeight='2em';
            k.style.fontSize=(sampleSize.lyric?.[0]||16)+'px';
            const next=node('div','');
            next.style.cssText='white-space:pre;overflow:hidden;line-height:1.85;font-size:'+(sampleSize.next?.[0]||14)+'px';
            next.append(...nextLabel(long?'100.70打/秒':'8.70打/秒'),long?' それぞれのみちをさがしてあるきだす':' それぞれのみちをさ');
            box.append(k,next);
            if(blank || on('stable')){
              const skip=node('div','',blank?'スペースキーでスキップ':'');
              skip.style.cssText='height:1.55rem;text-align:center;font-size:14px';box.append(skip);
            }
            const bar=node('div','progress'),fill=node('b');fill.style.width=progress+'%';bar.append(fill);box.append(bar);
          }
          if(ghost&&on('flash')&&progress>=55&&progress<65)box.style.background='rgba(245,80,65,'+p.flashOpacity/100+')';
          stage.append(box);
          return {box,roma,guide};
        }
        const players=[];if(showGhost)players.push(player(true));players.push(player(false));
        const room=wide&&!on('fitBoard')?vw:width;
        const extent=on('expandLines')?Math.min(room,Math.max(vw,...players.flatMap(r=>[...r.box.querySelectorAll('.roma,.kana,.lyric')].map(n=>n.scrollWidth>n.clientWidth?(n.scrollWidth+29)*zoom:0)))):vw;
        for(const r of players){
          r.box.style.width=extent/zoom+'px';followTyping(r.roma);followTyping(r.guide);
        }
        if(!wide)board.style.marginTop='6px';
        stage.append(board);
        frame.style.height=Math.ceil(stage.offsetHeight*scale)+'px';
        text.textContent=(sampleSize.measured?'実測に基づく縮小見本':'推定の縮小見本')+' ・ '+Math.round(vw)+' × '+Math.round(vh)+' px ・ '+Math.round(zoom*100)+'%'+(on('stable')?' ・ 高さ固定':'')+(on('expandLines')?' ・ 自動拡張':'')+(showGhost?' ・ リプレイあり':'');
      }
      queueLens();
    }
    activeDialog=dispose;
    document.body.append(dialog);dialog.showModal();
    renderSample();draw();
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
      if(!dialog.open)return;
      if(screen.clientWidth!==measured){
        measured=screen.clientWidth;changed=true;
        if(pane==='battle')paint();else queueLens();
      }
    }):null;
    let measured=screen.clientWidth;
    resize?.observe(screen);
    dialog.addEventListener('close',()=>resize?.disconnect(),{once:true});
    search.focus({preventScroll:true});
  }
  if(!opt.enabled){
    let audio,resuming;
  function unlock(){
    try{
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return;
      if(!audio || audio.state==='closed')audio=new Audio();
      if(audio.state==='suspended' && !resuming){
        resuming=audio.resume().catch(()=>{}).finally(()=>{resuming=null;});
      }
    }catch{}
  }
  function tone(key,preview=false,amount) {
    const volume=amount;
    if(!volume)return;
    unlock();
    if(!audio || audio.state!=='running'){
      if(preview && resuming)resuming.then(()=>{if(audio.state==='running')tone(key,true,volume);});
      return;
    }
    const start=audio.currentTime+.004;
    const notes=key==='line'?[[880,0,.055]]:[[659.25,0,.085],[987.77,.088,.145]];
    for(const [hz,delay,len] of notes){
      const at=start+delay;
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(hz,at);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.28*(volume/100)**1.5,at+.005);
      gain.gain.exponentialRampToValueAtTime(.0001,at+len);
      osc.connect(gain);gain.connect(audio.destination);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(at);osc.stop(at+len+.005);
    }
  }
    TTA.previewTone=(key,amount)=>tone(key,true,amount);
    return;
  }

(() => {
  'use strict';
  if (window.top !== window) return;

  const KEY = 'tt-roma-font-v1';
  const STYLE_ID = 'tt-roma-font-style';
  const HOST_ID = 'tt-roma-font-options';
  const SKIP = 'data-tt-roma-nonlatin';
  const MAIN_ACTIVE = 'data-tt-roma-main';
  const FONTS = ['TypingTube標準', 'Consolas', 'Courier New', 'Cascadia Mono', 'Lucida Console', 'JetBrains Mono'];
  const MODES = [...soloGames,...battleGames];
  const WORDS = ['v-game','v-battle','vocabulary-typing--game', 'vocabulary-typing-game', 'vocabulary-battle-play'];
  const PREVIEW = 'vocabulary-typing--mode-persistence';
  const targets = (modes, names) => modes.flatMap(mode => names.map(name => `[data-${mode}-target~="${name}"]`));
  const ROW = ['.typing-sub', ...targets(MODES, ['typingSub'])].join(', ');
  const PART = targets(MODES, ['typedSub', 'untypedSub']).join(', ');
  const PLAYER = MODES.map(id => `[data-controller~="${id}"]`).join(', ');
  const MAIN_ROW = ['.typing-main', ...targets(MODES, ['typingMain'])].join(', ');
  const MAIN_PART = targets(MODES, ['typedText', 'currentChar', 'untypedText']).join(', ');
  const MAIN = `${MAIN_ROW}, ${MAIN_PART}`;
  const DISPLAY = `${MAIN}, ${ROW}, ${PART}`;
  const chosenModes = new WeakMap();
  const GUIDE = [
    ROW, PART,
    ...targets(WORDS, ['romaTyped', 'romaRest']), ...targets([PREVIEW,'v-mode'], ['previewRoma'])
  ].join(', ');
  const PROTECTED = [
    '.typing-lyric', '.tt-bp-kana-line', `[${SKIP}]`, `[${MAIN_ACTIVE}] :is(${ROW}, ${PART})`,
    ...targets(MODES, ['currentLyric', 'nextLyric']),
    ...targets(WORDS, ['entryText', 'kanaTyped', 'kanaCurrent', 'kanaRest'])
  ].join(', ');
  const SCOPE = `:is(${GUIDE}, [${MAIN_ACTIVE}] :is(${MAIN}))`;
  const EXCLUDE = `:is(${PROTECTED})`;
  const SELECTOR = `.tt-ghost-roma, .tt-ghost-roma span, :is(${SCOPE}, ${SCOPE} span):not(${EXCLUDE}, ${EXCLUDE} *)`;
  const NON_LATIN = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;
  const metric = (n, min, max) => Number.isFinite(n) && n >= min && n <= max ? n : null;
  function normalize(value) {
    return {
      enabled: value?.enabled === true,
      font: FONTS.includes(value?.font) ? value.font : 'Consolas',
      uppercase: value?.uppercase === true,
      size: metric(value?.size, 8, 96),
      spacing: metric(value?.spacing, -3, 20),
      joinBattle: value?.joinBattle !== false
    };
  }

  function rules(config) {
    if (!config.enabled) return '';
    const list = [];
    if (config.font !== FONTS[0]) {
      list.push(`font-family: "${config.font}", monospace !important;`, 'font-variant-ligatures: none !important;');
    }
    if (config.uppercase) list.push('text-transform: uppercase !important;');
    if (config.size !== null) list.push(`font-size: ${config.size}px !important;`);
    if (config.spacing !== null) list.push(`letter-spacing: ${config.spacing}px !important;`);
    return list.join('\n');
  }

  let config = normalize(GM_getValue(KEY, null));
  let css = rules(config);
  const options = new Map();
  const tabPane = '[data-tp-set-target~="tabContent"][data-tab],[data-typing--settings-target~="tabContent"][data-tab], [data-typing-settings-target~="tabContent"][data-tab]';
  const tabButton = '[data-tp-set-tab-param],[data-typing--settings-tab-param],[data-typing-settings-tab-param]';
  const runs = [
    ['bt-play', 'typedText', 'currentChar', 'untypedText'],
    ['bt-play', 'typedSub', 'untypedSub'],
    ['v-battle', 'kanaTyped', 'kanaCurrent', 'kanaRest'],
    ['v-battle', 'romaTyped', 'romaRest'],
    ['battle-play', 'typedText', 'currentChar', 'untypedText'],
    ['battle-play', 'typedSub', 'untypedSub'],
    ['vocabulary-battle-play', 'kanaTyped', 'kanaCurrent', 'kanaRest'],
    ['vocabulary-battle-play', 'romaTyped', 'romaRest']
  ].map(([mode,...names]) => targets([mode], names));
  const firstRun = runs.map(parts => parts[0]).join(',');
  const joined = 'data-tt-battle-joined';
  const spaces = new WeakMap();
  function restoreLine(row) {
    row.removeAttribute(joined);
    for (const node of row.childNodes) {
      if (!spaces.has(node)) continue;
      if (node.data === '') node.data = spaces.get(node);
      spaces.delete(node);
    }
  }
  function joinLine(row) {
    if (!row || !row.isConnected) return;
    const parts = row.children;
    const valid = config.joinBattle && runs.some(seq =>
      seq.length === parts.length && seq.every((sel,i) => parts[i].matches(sel)));
    if (!valid) {
      if (row.hasAttribute(joined)) restoreLine(row);
      return;
    }
    row.toggleAttribute(joined, true);
    for (const node of row.childNodes) {
      if (node.nodeType !== 3 || !/^[ \t\n\r\f\u00a0]+$/.test(node.data)) continue;
      if (!node.previousElementSibling || !node.nextElementSibling) continue;
      spaces.set(node, node.data);
      node.data = '';
    }
  }
  function joinInside(scope) {
    if (!config.joinBattle) return;
    if (scope.matches?.(firstRun)) joinLine(scope.parentElement);
    for (const node of scope.querySelectorAll(firstRun)) joinLine(node.parentElement);
  }
  function resetJoins() {
    for (const row of document.querySelectorAll('['+joined+']')) restoreLine(row);
  }

  const fontControls = ['romaLetterSpacing','kanaLetterSpacing','romaFontSize','kanaFontSize'].map(k=>'[data-setting="'+k+'"]').join(',');
  const joinLabel = '対戦中の入力済み・現在・未入力の間の余分な空白を詰める';
  function syncJoinChecks() {
    for (const el of document.querySelectorAll('.tt-battle-spacing input')) el.checked = config.joinBattle;
  }
  function placeJoinCheck(pane, isInput) {
    const found = pane.querySelector('.tt-battle-spacing');
    if (!isInput) { found?.remove(); return; }
    const anchor = pane.querySelector('[data-setting="romaLetterSpacing"]') || pane.querySelector(fontControls);
    const section = anchor?.closest('[data-tp-set-target~="tabContent"] > section,fieldset,details,.settings-group,.setting-group,.settings-section,.setting-section,.settings-block');
    const parent = section && pane.contains(section) ? section : pane;
    if (found && parent === found.parentElement) return;
    const label = found || document.createElement('label');
    if (!found) {
      label.className = 'tt-battle-spacing';
      label.setAttribute('data-turbo-temporary','');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = config.joinBattle;
      box.addEventListener('change', () => {
        const next = { ...config, joinBattle: box.checked };
        try { GM_setValue(KEY, next); }
        catch { box.checked = config.joinBattle; return; }
        apply(next);
      });
      label.append(box, joinLabel);
    }
    if (parent === pane && anchor) {
      let row = anchor;
      while (row.parentElement !== pane) row = row.parentElement;
      row.after(label);
    } else if (anchor) parent.append(label);
    else parent.prepend(label);
  }

  const tabWatch = [tabPane,tabButton,fontControls,'.tt-battle-spacing'].join(',');
  let sheet = null;

  function syncMode(root) {
    const id = MODES.find(name => root.getAttribute('data-controller')?.split(/\s+/).includes(name));
    let mode;
    try {
      const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      const c = pageWindow.Stimulus?.getControllerForElementAndIdentifier(root, id);
      if (isBattle(id)) mode = c?._getDisplayMode?.();
      else if (c?.replayModeValue) mode = 'kana';
      else if (c?.inputMode) {
        mode = c.inputMode.kanaMode && c.settingsController?.getSetting?.('kanaModeDisplay') === 'roma'
          ? 'roma' : c.inputMode.display;
      }
    } catch {}
    if (mode !== 'roma' && mode !== 'kana') {
      const main = root.querySelector(MAIN_ROW)?.textContent ??
        Array.from(root.querySelectorAll(MAIN_PART), el => el.textContent).join('');
      const sub = root.querySelector(ROW)?.textContent ??
        Array.from(root.querySelectorAll(PART), el => el.textContent).join('');
      mode = NON_LATIN.test(main) ? 'kana' : NON_LATIN.test(sub) && main ? 'roma' :
        chosenModes.get(root) || (/\p{Script=Latin}/u.test(main) && !sub ? 'roma' : 'kana');
    }
    root.toggleAttribute(MAIN_ACTIVE, mode === 'roma');
  }

  function collectPlayers(scope, set) {
    if (scope.matches?.(PLAYER)) set.add(scope);
    for (const root of scope.querySelectorAll(PLAYER)) set.add(root);
  }

  function syncStyle() {
    if (!document.head) return;
    sheet = document.getElementById(STYLE_ID) || sheet;
    if (!document.getElementById('tt-battle-spacing-style')) {
      const style = document.createElement('style');
      style.id = 'tt-battle-spacing-style';
      style.textContent = `
        [data-tt-battle-joined] { column-gap: 0 !important; }
        [data-tt-battle-joined] > :not(:last-child) { margin-inline-end:0!important; padding-inline-end:0!important; }
        [data-tt-battle-joined] > :not(:first-child) { margin-inline-start:0!important; padding-inline-start:0!important; }
        .tt-battle-spacing { display:flex; align-items:center; gap:9px; padding:9px 0; font-size:.88rem; line-height:1.5; color:inherit; cursor:pointer; }
        .tt-battle-spacing input { margin:0; flex:0 0 auto; width:17px; height:17px; accent-color:var(--accent,#ff963c); }
      `;
      document.head.append(style);
    }
    if (!css) {
      sheet?.remove();
      return;
    }
    if (!sheet) {
      sheet = document.createElement('style');
      sheet.id = STYLE_ID;
    }
    const text = `${SELECTOR} {\n${css}\n}`;
    if (sheet.textContent !== text) sheet.textContent = text;
    if (sheet.parentNode !== document.head) document.head.append(sheet);
  }

  function checkLine(node) {
    const row = node.closest(ROW);
    if (!row && node.parentElement && node.matches(PART)) {
      const parts = Array.from(node.parentElement.children).filter(el => el.matches(PART));
      const skip = parts.some(el => NON_LATIN.test(el.textContent));
      for (const part of parts) part.toggleAttribute(SKIP, skip);
      return;
    }
    if (row && row !== node) node.removeAttribute(SKIP);
    const line = row || node;
    line.toggleAttribute(SKIP, NON_LATIN.test(line.textContent));
  }

  function scan(root, pending) {
    if (!css) return;
    const players = pending || new Set();
    collectPlayers(root, players);
    if (!pending) for (const player of players) syncMode(player);
    if (root.matches?.(GUIDE)) checkLine(root);
    for (const node of root.querySelectorAll(GUIDE)) checkLine(node);
  }

  function apply(value) {
    const wasJoined = config.joinBattle;
    config = normalize(value);
    if (config.joinBattle !== wasJoined) {
      if (config.joinBattle) joinInside(document); else resetJoins();
    }
    syncJoinChecks();
    const active = Boolean(css);
    css = rules(config);
    syncStyle();
    if (css && !active) scan(document);
    if (!css && active) {
      clearMarkers();
    }
    for (const ui of options.values()) ui.render();
  }

  function buildOptions() {
    const host = document.createElement('div');
    host.className = HOST_ID;
    host.setAttribute('data-turbo-temporary', '');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style id="tt-roma-font-ui">
        :host { all: initial; display: block; margin: 0 0 10px; color: #f6f5f4; color-scheme: dark; font: 14px/1.5 system-ui, sans-serif; }
        * { box-sizing: border-box; }
        [hidden] { display: none !important; }
        button, select, input { color: inherit; font: inherit; }
        button, select, input[type=number] { min-width: 0; border: 1px solid #504e56; border-radius: 7px; padding: 6px 9px; background: #242429; }
        button, select, input[type=checkbox] { cursor: pointer; }
        button:hover { border-color: #fc9b49; background: #34333a; }
        :focus-visible { outline: 2px solid #ffa250; outline-offset: 2px; }
        #toggle { display: flex; align-items: center; gap: 7px; margin: 0; box-shadow: 0 2px 8px #0003; font-size: 13px; font-weight: 600; }
        #toggle b { font: 700 16px/1.2 Consolas, monospace; color: #ffab66; }
        #toggle[data-active]::after { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #ff963c; }
        #panel { position: static; margin-top: 6px; width: min(100%, 32rem); padding: 16px; border-radius: 13px; background: #19191e; border: 1px solid #48474e; box-shadow: 0 10px 35px #0006; }
        header, footer, .on { display: flex; gap: 8px; align-items: center; }
        header, footer { justify-content: space-between; }
        header strong { font-size: 16px; }
        #close { font: 20px/1 system-ui; padding: 3px 6px; background: transparent; border-color: transparent; }
        .on { margin: 11px 0; cursor: pointer; font-weight: 600; }
        #enable, #previous, #joinBattle { width: 17px; height: 17px; margin: 0; accent-color: #ff963c; }
        fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
        fieldset:disabled { opacity: .55; }
        fieldset label { display: grid; gap: 4px; font-size: 13px; }
        select, input[type=number] { width: 100%; background: #111115; }
        .metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 11px; }
        small, #status { color: #bdbbc4; font-size: 12px; }
        small { display: block; margin: 7px 0 11px; }
        #sample { padding: 12px 10px; background: #101014; border-radius: 8px; white-space: nowrap; overflow: auto; font: 18px/1.5 sans-serif; }
        #sample span { color: #ffad70; }
        footer { margin-top: 12px; }
        footer button { font-size: 12px; }
        #status[data-error] { color: #ffae9e; }

      </style>
      <button type="button" id="toggle" aria-label="見本フォント" title="見本フォント" aria-controls="panel" aria-expanded="false"><b>Aa</b><span>見本フォント</span></button>
      <section id="panel" role="region" aria-labelledby="heading" hidden>
        <header><strong id="heading">ローマ字の見本フォント</strong><button type="button" id="close" aria-label="閉じる">×</button></header>
        <label class="on"><input id="enable" type="checkbox">フォント設定を有効にする</label>
        <fieldset id="fields">
          <label>フォント<select id="font"></select></label>
          <div class="metrics">
            <label>文字サイズ(px)<input id="size" type="number" placeholder="標準" min="8" max="96" step="0.1"></label>
            <label>文字間隔(px)<input id="spacing" type="number" placeholder="標準" min="-3" max="20" step="0.1"></label>
          </div>
        </fieldset>
        <small>空欄の場合はサイトで指定されている設定を使います。未インストールのフォントは、別の等幅フォントで表示します。</small>
        <label class="on"><input type="checkbox" id="joinBattle"><span>${joinLabel}</span></label>
        <div id="sample" aria-label="表示サンプル"><span>typing</span>Tube iIl1 Wm0</div>
        <small>大文字にしても入力判定は変わりません。</small>
        <footer><button type="button" id="reset">初期設定に戻す</button><span id="status" role="status">変更は自動保存</span></footer>
      </section>
      <label class="on" style="color:var(--text-primary,#aaa)"><input type="checkbox" id="previous">曲のオンライン対戦で前回の自分と競う</label>
      <small id="previous-status">この譜面の最新のリプレイをプレイ欄の上に表示します。</small>`;
    const byId = id => root.getElementById(id);
    const previous=byId('previous'), replayKey='tt-battle-previous-v1';
    previous.checked=GM_getValue(replayKey,false)===true;
    previous.addEventListener('change',()=>{
      try{
        GM_setValue(replayKey,previous.checked);
        for(const ui of options.values())ui.host.shadowRoot.getElementById('previous').checked=previous.checked;
        document.dispatchEvent(new Event('tt-assist-battle-replay'));
        byId('previous-status').textContent=previous.checked?'オン：曲ごとに前回の記録を検索します。':'オフ：オンライン対戦では履歴を検索、表示しません。:デフォルト';
      }catch{previous.checked=!previous.checked;byId('previous-status').textContent='保存できませんでした。';}
    });
    const toggle = byId('toggle'), panel = byId('panel'), enable = byId('enable');
    const font = byId('font'), size = byId('size'), spacing = byId('spacing'), status = byId('status');
    for (const upper of [false, true]) {
      const group = document.createElement('optgroup');
      group.label = upper ? '大文字' : '通常';
      for (const name of FONTS) {
        const option = document.createElement('option');
        option.value = name + (upper ? '|upper' : '');
        option.textContent = name + (upper ? '（大文字）' : '');
        group.append(option);
      }
      font.append(group);
    }

    function render() {
      toggle.toggleAttribute('data-active', Boolean(css));
      enable.checked = config.enabled;
      byId('joinBattle').checked = config.joinBattle;
      byId('fields').disabled = !config.enabled;
      font.value = config.font + (config.uppercase ? '|upper' : '');
      for (const input of [size, spacing]) {
        const value = config[input.id];
        if (value !== input.valueAsNumber) input.value = value ?? '';
      }
      byId('sample').style.cssText = css;
    }
    function save(value) {
      const next = normalize(value);
      try {
        GM_setValue(KEY, next);
        status.removeAttribute('data-error');
        status.textContent = '保存しました';
      } catch {
        render();
        status.setAttribute('data-error', '');
        status.textContent = '保存できませんでした';
        return;
      }
      apply(next);
    }
    function change() {
      const [name, upper] = font.value.split('|');
      save({ ...config, enabled: enable.checked, font: name, uppercase: upper === 'upper' });
    }
    function close(restore = false) {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (restore) toggle.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => {
      if (!panel.hidden) return close();
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      enable.focus({ preventScroll: true });
    });
    byId('close').addEventListener('click', () => close(true));
    byId('reset').addEventListener('click', () => save(null));
    byId('joinBattle').addEventListener('change', e => save({ ...config, joinBattle: e.target.checked }));
    enable.addEventListener('change', change);
    font.addEventListener('change', change);
    for (const input of [size, spacing]) {
      input.addEventListener('input', () => {
        if (!input.validity.valid) return;
        save({ ...config, [input.id]: input.valueAsNumber });
      });
      input.addEventListener('change', () => {
        if (!input.reportValidity()) render();
      });
    }
    root.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      } else if (event.key === 'Enter' && (event.target === size || event.target === spacing)) {
        event.preventDefault();
        event.target.blur();
      }
    });

    render();
    return { host, render, close };
  }

  function mount() {
    if(!opt.nativeOptions)return;
    for (const [pane, ui] of options) {
      if (!pane.isConnected || !pane.matches(tabPane)) { ui.host.remove(); options.delete(pane); }
    }
    for (const pane of document.querySelectorAll(tabPane)) {
      const owner = pane.closest('.settings-panel,.settings-overlay,[data-controller~="tp-set"],[data-controller~="typing--settings"],[data-controller~="typing-settings"]');
      const key = pane.dataset.tab;
      const inputPane = /^input([_-]settings)?$/i.test(key) || !!pane.querySelector(fontControls) ||
        !!owner && [...owner.querySelectorAll(tabButton)].some(b =>
          (b.getAttribute('data-tp-set-tab-param') || b.getAttribute('data-typing--settings-tab-param') || b.getAttribute('data-typing-settings-tab-param')) === key &&
          /^(入力|input)$/i.test(b.textContent.trim()));
      placeJoinCheck(pane, inputPane);
      const named = owner && [...owner.querySelectorAll(tabButton)].some(b =>
        (b.getAttribute('data-tp-set-tab-param') || b.getAttribute('data-typing--settings-tab-param') || b.getAttribute('data-typing-settings-tab-param')) === key &&
        /^(その他|other|others|miscellaneous)$/i.test(b.textContent.trim()));
      if (!named && !/^(others?|misc)([_-]settings)?$/i.test(key) && !pane.querySelector('[data-setting="adjustScrollOnStart"],[data-setting="manualRankingSubmit"]')) {
        options.get(pane)?.host.remove(); options.delete(pane); continue;
      }
      let ui = options.get(pane);
      if (!ui) { ui = buildOptions(); options.set(pane,ui); }
      if (pane.firstElementChild !== ui.host) pane.prepend(ui.host);
    }
  }

  function clearMarkers() {
    for (const node of document.querySelectorAll(`[${SKIP}], [${MAIN_ACTIVE}]`)) {
      node.removeAttribute(SKIP);
      node.removeAttribute(MAIN_ACTIVE);
    }
  }

  function refresh() {
    syncStyle();
    joinInside(document);
    if (!css) {
      clearMarkers();
    } else scan(document);
    mount();
  }

  function start() {
    const installed = 'data-tt-roma-font-installed';
    if (document.documentElement.hasAttribute(installed)) return;
    document.documentElement.setAttribute(installed, '');
    syncStyle();
    let cachePending = false;
    const observer = new MutationObserver(records => {
      if (!document.getElementById('tt-battle-spacing-style') || (css && (!sheet?.isConnected || sheet.parentNode !== document.head))) syncStyle();
      if (cachePending) return;
      const changed = new Set(), players = new Set();
      let remount = false;
      for (const record of records) {
        const node = record.target.nodeType === 1 ? record.target
          : record.target === document ? document.documentElement : record.target.parentElement;
        if (!node || node === sheet || node === document.head) continue;
        if (config.joinBattle) {
          if (node.hasAttribute(joined)) joinLine(node);
          else if (record.type === 'attributes' && /^data-(?:bt-play|v-battle|battle-play|vocabulary-battle-play)-target$/.test(record.attributeName)) joinLine(node.parentElement);
          else if (record.type === 'childList' && node.firstElementChild?.matches(firstRun)) joinLine(node);
        }
        if (css) {
          const guide = node.closest(GUIDE);
          if (guide) changed.add(guide.closest(ROW) || guide);
          if (node.closest(DISPLAY)) {
            const player = node.closest(PLAYER);
            if (player) players.add(player);
          }
        }
        if (record.type === 'attributes') {
          if (node.matches(tabWatch) || options.has(node)) remount = true;
          if (css && node.matches(GUIDE)) changed.add(node);
          if (node.matches(PLAYER) && css) players.add(node);
          else if (node.hasAttribute(MAIN_ACTIVE)) node.removeAttribute(MAIN_ACTIVE);
          continue;
        }
        if (node.matches(tabPane) || [...record.removedNodes].some(el => el.nodeType === 1 && (el.matches(tabWatch) || el.querySelector(tabWatch)))) remount = true;
        for (const child of record.addedNodes) {
          if (child.nodeType !== 1 || child.classList.contains(HOST_ID) || child === sheet) continue;
          if (child.matches(tabWatch) || child.querySelector(tabWatch)) remount = true;
          joinInside(child);
          if (css) {
            scan(child, players);
            if (child.matches(DISPLAY) || child.querySelector(DISPLAY)) {
              const player = child.closest(PLAYER);
              if (player) players.add(player);
            }
          }
        }
      }
      for (const node of changed) if (node.isConnected) checkLine(node);
      for (const player of players) if (player.isConnected) syncMode(player);
      if (remount) mount();
    });
    observer.observe(document, {
      childList: true, characterData: true, subtree: true, attributes: true,
      attributeFilter: ['data-tab','data-setting','data-tp-set-target','data-typing--settings-target','data-typing-settings-target','data-controller', ...[...MODES, ...WORDS, PREVIEW, 'v-mode'].map(mode => `data-${mode}-target`)]
    });
    const resume = () => {
      cachePending = false;
      refresh();
    };
    document.addEventListener('turbo:before-cache', () => {
      cachePending = true;
      for (const ui of options.values()) { ui.close(); ui.host.remove(); }
      options.clear();
      for (const label of document.querySelectorAll('.tt-battle-spacing')) label.remove();
      resetJoins();
      clearMarkers();
    });
    document.addEventListener('click', event => {
      const button = event.target?.closest?.('[data-tp-game-mode-param],[data-typing--game-mode-param], [data-typing-game-mode-param]');
      const player = button?.closest(PLAYER);
      if (!player) return;
      const key = (button.getAttribute('data-tp-game-mode-param') || button.getAttribute('data-typing--game-mode-param') || button.getAttribute('data-typing-game-mode-param') || '').replace(/_practice$/, '');
      if (!['roma_display', 'kana_display', 'kana_input', 'flick'].includes(key)) return;
      chosenModes.set(player, key === 'roma_display' ? 'roma' : 'kana');
      if (css) queueMicrotask(() => { if (css && player.isConnected) syncMode(player); });
    }, true);
    for (const event of ['turbo:render', 'turbo:load']) document.addEventListener(event, resume);
    window.addEventListener('pageshow', () => {
      apply(GM_getValue(KEY, null));
      resume();
    });
    GM_addValueChangeListener('tt-battle-previous-v1',(_k,_old,value,remote)=>{
      if(remote)for(const ui of options.values())ui.host.shadowRoot.getElementById('previous').checked=value===true;
    });
    GM_addValueChangeListener(KEY, (_key, _old, value, remote) => {
      if (remote) apply(value);
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', resume, { once: true });
    else resume();
  }

  if (document.documentElement) start();
  else {
    const wait = new MutationObserver(() => {
      if (!document.documentElement) return;
      wait.disconnect();
      start();
    });
    wait.observe(document, { childList: true });
  }
})();

((startRank) => {
  if(!opt.rank)return;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startRank,{once:true});
  else startRank();
})(function startRankSearch(){
(() => {
'use strict';

if(window.top!==window||document.__ttCloudRankInstalled)return;
document.__ttCloudRankInstalled=true;

const DEFAULT_DATA_URL='https://raw.githubusercontent.com/takesann55/typingtube-ranking-data/main/typingtube_rankings_v001.bin';
const STORAGE_KEY='tt-cloud-rank-data-url-v006';
const CHOICE_KEY='tt-cloud-rank-choice-v080';
const CATALOG_KEY='tt-cloud-rank-catalog-v080';
const DATE_KEY='tt-cloud-rank-dates-v080';
const CACHE_TTL=60*60*1000;
const MAX_RESULTS=opt.results;
const FILE_PATTERN=/^typingtube_rankings_v(\d+)\.bin$/;

let rows=[],anchor=null,open=false,settingsOpen=false;
let catalog=[],catalogIdentity='',catalogPromise=null,catalogGeneration=0;
let loadGeneration=0,loadedLabel='',loadedURL='',datesPromise=null;
let apiBlockedUntil=0;

const oldURL=GM_getValue(STORAGE_KEY,DEFAULT_DATA_URL);
let choice=GM_getValue(CHOICE_KEY,null);

if(!choice||!['latest','file','custom'].includes(choice.mode)||typeof choice.url!=='string'){
  choice={mode:oldURL===DEFAULT_DATA_URL?'latest':'custom',url:oldURL||DEFAULT_DATA_URL};
}

let dateCache=GM_getValue(DATE_KEY,{});
if(!dateCache||typeof dateCache!=='object'||Array.isArray(dateCache))dateCache={};

const normalize=value=>String(value).normalize('NFKC').toLocaleLowerCase('ja-JP');

const make=(tag,className,label)=>{
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(label!==undefined)element.textContent=label;
  return element;
};

const safeSave=async(key,value)=>{
  try{
    await GM_setValue(key,value);
  }catch(error){
    console.warn('TypingTube設定の保存に失敗しました。',error);
  }
};

function parseRawURL(value) {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.hostname!=='raw.githubusercontent.com'){
    throw new Error('GitHubのRaw URLを指定してください');
  }
  const parts=url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if(parts.length<4||parts.some(part=>part==='.'||part==='..')){
    throw new Error('ファイルのURLが不正です');
  }
  const[owner,repo,ref,...rest]=parts;
  const path=rest.join('/');
  const slash=path.lastIndexOf('/');
  return{
    owner,repo,ref,path,
    dir:slash<0?'':path.slice(0,slash),
    identity:`${owner}/${repo}/${ref}/${slash<0?'':path.slice(0,slash)}`
  };
}

function rawFileURL(source,path) {
  return`https://raw.githubusercontent.com/${encodeURIComponent(source.owner)}/${encodeURIComponent(source.repo)}/${encodeURIComponent(source.ref)}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

function apiBase(source) {
  return`https://api.github.com/repos/${encodeURIComponent(source.owner)}/${encodeURIComponent(source.repo)}`;
}

function dateText(value) {
  const date=new Date(value);
  return value&&Number.isFinite(date.getTime())?
    new Intl.DateTimeFormat('ja-JP',{
      timeZone:'Asia/Tokyo',
      year:'numeric',
      month:'2-digit',
      day:'2-digit',
      hour:'2-digit',
      minute:'2-digit',
      hour12:false
    }).format(date)+'JST':
    '取得できませんでした';
}

function captureText(file) {
  return file.url===DEFAULT_DATA_URL?'収集日:2026y/9m/25d':'収集日:未登録';
}

function versionText(file) {
  return`v${file.version} ／ ${captureText(file).replace('収集日：','')}`;
}

const host=make('div');
host.id='tt-cloud-id-search-v006';
const root=host.attachShadow({mode:'open'});
const css=make('style');

css.textContent=`
    :host { all: initial; } * { box-sizing: border-box; }
    button, input, select { font: inherit; }
    .search-row { display: flex; gap: 5px; align-items: center; height: 100%; font: 14px sans-serif; }
    .query { flex: 1; min-width: 0; width: 100%; height: 100%; padding: 0 10px;
      border: 1px solid #aab6c1; border-radius: 6px; background: #fff; color: #17202a; }
    .query:focus { outline: 2px solid #2680c2; }
    button { border: 1px solid #aab6c1; border-radius: 6px; background: #fff; color: #17202a;
      cursor: pointer; padding: 5px 8px; }
    button:hover { background: #edf3fa; } button:disabled { opacity: .6; cursor: wait; }
    .gear { height: 100%; flex: none; }
    .drop { position: absolute; top: calc(100% + 6px); right: 0;
      width: min(480px, calc(100vw - 24px)); max-height: min(650px, calc(100vh - 100px));
      overflow: auto; background: #fff; color: #17202a; border: 1px solid #bbc8d3;
      border-radius: 10px; box-shadow: 0 8px 28px #0005; padding: 12px; font: 14px/1.5 sans-serif; }
    [hidden] { display: none !important; }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .head strong { font-size: 15px; } .head-actions { display: flex; align-items: center; gap: 8px; }
    .status, .catalog-status { color: #425568; margin: 8px 0; overflow-wrap: anywhere; }
    .settings { border: 1px solid #d9e2ea; border-radius: 7px; padding: 10px; margin: 8px 0; }
    label { display: block; font-size: 12px; margin: 6px 0 4px; }
    .settings-row { display: flex; gap: 6px; align-items: center; }
    .version-select, .url { min-width: 0; flex: 1; width: 100%; padding: 6px;
      border: 1px solid #aab6c1; border-radius: 5px; background: #fff; color: #17202a; }
    .note { color: #586a7a; font-size: 12px; margin: 7px 0; }
    .history { list-style: none; margin: 0 0 10px; padding: 0; max-height: 250px; overflow: auto; }
    .history-item { border-top: 1px solid #dce5ee; padding: 9px 0; }
    .history-item.is-selected { background: #edf5ff; }
    .history-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .history-date, .history-file { font-size: 12px; color: #506273; overflow-wrap: anywhere; }
    summary { cursor: pointer; font-size: 12px; }
    .results { list-style: none; padding: 0; margin: 0; }
    .item { border-top: 1px solid #e1e7ed; padding: 9px 0; overflow-wrap: anywhere; }
    .title { font-weight: 600; } .meta { color: #425568; margin: 4px 0; }
    .actions { display: flex; align-items: center; gap: 10px; }
    a { color: #07569d; text-decoration: underline; }
`;

root.append(css);

const searchRow=make('div','search-row');
const query=make('input','query');
query.type='search';
query.placeholder='曲IDで検索';
query.autocomplete='off';
query.setAttribute('aria-label','曲名からIDを検索');

const gear=make('button','gear','⚙');
gear.type='button';
gear.title='ランキングの版・更新履歴';

searchRow.append(query,gear);

const drop=make('div','drop');
drop.hidden=true;

const head=make('div','head');
const repoLink=make('a','','GitHubの更新履歴');
repoLink.href='https://github.com/takesann55/typingtube-ranking-data';
repoLink.target='_blank';
repoLink.rel='noopener noreferrer';

const close=make('button','close','×');
close.type='button';
close.setAttribute('aria-label','閉じる');

const headActions=make('div','head-actions');
headActions.append(repoLink,close);
head.append(make('strong','','月間ランキング 曲ID検索'),headActions);

const status=make('div','status','ランキングを読み込み中…');
status.setAttribute('aria-live','polite');

const settings=make('section','settings');
settings.hidden=true;

const versionLabel=make('label','','検索するランキングの版');
versionLabel.htmlFor='tt-ranking-version';

const versionSelect=make('select','version-select');
versionSelect.id='tt-ranking-version';
const refresh=make('button','','履歴を再更新');
refresh.type='button';

const selectRow=make('div','settings-row');
selectRow.append(versionSelect,refresh);

const catalogStatus=make('div','catalog-status','確認中…');
catalogStatus.setAttribute('aria-live','polite');

const history=make('ol','history');
const explanation=make('p','note','収集日 はランキングが記録された日です。GitHub追加・最終変更はコミット記録の日時で、収集日とは異なります。');
const advanced=make('details');
advanced.append(make('summary','','詳細設定：別のRaw URLを使う'));

const urlInput=make('input','url');
urlInput.type='url';
urlInput.value=choice.url;
urlInput.setAttribute('aria-label','ランキングデータのGitHub Raw URL');

const load=make('button','load','読込');
load.type='button';

const advancedRow=make('div','settings-row');
advancedRow.append(urlInput,load);
advanced.append(advancedRow);

settings.append(versionLabel,selectRow,catalogStatus,explanation,history,advanced);

const results=make('ul','results');
drop.append(head,status,settings,results);
root.append(searchRow,drop);
host.setAttribute('data-turbo-temporary','');

function showDrop() {
  open=true;
  drop.hidden=false;
}

function hideDrop() {
  open=false;
  drop.hidden=true;
}

function toggleSettings() {
  settingsOpen=!settingsOpen;
  settings.hidden=!settingsOpen;
  showDrop();
  if(settingsOpen){
    versionSelect.focus();
    void refreshCatalog().then(()=>hydrateDates()).catch(showCatalogError);
  }
}

const topbarSelector='.topbar,header[data-layout-part="topbar"],#layout-part-topbar';
const barActions=field=>field.closest(topbarSelector)?.querySelector('.topbar-actions,#topbarSearch + div,[data-layout-slot="search_mode"] + div');
const searchAnchor = '#topbarSearchInput, header[data-layout-part="topbar"] [data-search-target~="input"], .topbar input.topbar-search-input, .topbar-search input[data-action*="search#submit"]';
const measure = typeof ResizeObserver === 'function' ? new ResizeObserver(schedulePosition) : null;
let queued = false;
function schedulePosition() {
  if(queued) return;
  queued=true;
  requestAnimationFrame(()=>{queued=false;position();});
}
function position() {
  if(!document.body)return;
  if(host.parentNode!==document.body){
    const stale=document.getElementById(host.id);
    if(stale && stale!==host)stale.remove();
    document.body.append(host);
  }
  const choices=[...document.querySelectorAll(searchAnchor)];
  const found=choices.find(el=>el.getClientRects().length) || choices[0] || null;
  if(anchor!==found){
    measure?.disconnect();
    anchor=found;
    if(anchor){
      measure?.observe(anchor);
      const actions=barActions(anchor);
      if(actions)measure?.observe(actions);
    }
  }
  if(!found?.isConnected || !found.getClientRects().length){
    host.style.display='none';
    hideDrop();
    return;
  }
  const rect=found.getBoundingClientRect();
  const actions=barActions(found)?.getBoundingClientRect();
  const edge=actions?.width && actions.left>=rect.right ? actions.left : window.innerWidth-4;
  const width=Math.min(265,edge-rect.right-16);
  const inline=width>=160;
  const left=inline ? rect.right+8 : Math.max(8,Math.min(rect.left,window.innerWidth-273));
  const top=inline ? rect.top : Math.max(rect.bottom,found.closest(topbarSelector)?.getBoundingClientRect().bottom||0)+5;
  Object.assign(host.style,{
    position:'fixed',zIndex:'2147483000',display:'block',
    left:Math.round(left)+'px',top:Math.round(top)+'px',
    width:Math.round(inline?width:Math.min(265,window.innerWidth-left-8))+'px',
    height:Math.max(30,Math.round(rect.height))+'px'
  });
  drop.style.right='auto';
  drop.style.left=Math.min(0,window.innerWidth-left-Math.min(480,window.innerWidth-24)-12)+'px';
  drop.style.maxHeight=Math.max(100,window.innerHeight-top-rect.height-18)+'px';
}

function requestGitHub(url,responseType='json') {
  const parsed=new URL(url);

  if(parsed.protocol!=='https:'||!['api.github.com','raw.githubusercontent.com'].includes(parsed.hostname)){
    return Promise.reject(new Error('対応していないデータ取得先です'));
  }

  const isAPI=parsed.hostname==='api.github.com';

  if(isAPI&&Date.now()<apiBlockedUntil){
    return Promise.reject(new Error('GitHubの取得が制限されています。時間をおいて再度試行してください'));
  }

  return new Promise((resolve,reject)=>{
    GM_xmlhttpRequest({
      method:'GET',
      url:parsed.href,
      responseType,
      timeout:30000,
      anonymous:true,
      nocache:true,
      headers:isAPI?{
        Accept:'application/vnd.github+json',
        'X-GitHub-Api-Version':'2022-11-28'
      }:{},

      onload:response=>{
        if(response.status!==200){
          if(isAPI&&[403,429].includes(response.status)){
            const reset=response.responseHeaders?.match(/^x-ratelimit-reset:\s*(\d+)/im)?.[1];
            apiBlockedUntil=Math.max(
              Date.now()+60*1000,
              reset?Number(reset)*1000:Date.now()+15*60*1000
            );
          }

          reject(new Error(
            isAPI&&[403,429].includes(response.status)?
              'GitHubの取得が制限されています。時間をおいて再度試行してください':
              `HTTP ${response.status}`
          ));
          return;
        }

        try{
          const data=responseType==='json'?
            (
              typeof response.response==='string'?
                JSON.parse(response.response):
                response.response??JSON.parse(response.responseText)
            ):
            response.response;

          resolve({data,headers:response.responseHeaders||''});
        }catch(_){
          reject(new Error('データを読み取れませんでした'));
        }
      },

      onerror:()=>reject(new Error('通信に失敗しました')),
      ontimeout:()=>reject(new Error('失敗:Timeout'))
    });
  });
}

function catalogFromEntries(entries,source) {
  if(!Array.isArray(entries))throw new Error('ランキング一覧の形式が不正です');

  return entries
    .filter(entry=>entry.type==='file'||entry.type==='blob')
    .map(entry=>{
      const path=entry.path;
      if(typeof path!=='string')return null;

      const slash=path.lastIndexOf('/');
      if((slash<0?'':path.slice(0,slash))!==source.dir)return null;

      const name=slash<0?path:path.slice(slash+1);
      const match=name.match(FILE_PATTERN);
      if(!match||!Number.isSafeInteger(Number(match[1])))return null;

      return{
        name,
        path,
        sha:entry.sha,
        version:Number(match[1]),
        url:rawFileURL(source,path)
      };
    })
    .filter(Boolean)
    .sort((a,b)=>b.version-a.version||a.name.localeCompare(b.name));
}

function renderCatalog() {
  versionSelect.replaceChildren();

  const latest=make('option','',catalog.length?
    `最新版を自動選択（v${catalog[0].version}）`:
    '最新版を自動選択'
  );
  latest.value='latest';
  versionSelect.append(latest);

  for(const file of catalog){
    const date=dateCache[`${catalogIdentity}/${file.path}/${file.sha}`]?.added;
    const option=make('option','',versionText(file)+(date?` ／ 公開 ${dateText(date).split(' ')[0]}`:''));
    option.value=file.url;
    versionSelect.append(option);
  }

  if(choice.mode!=='latest'&&!catalog.some(file=>file.url===choice.url)){
    const option=make('option','',choice.mode==='custom'?
      '個別のURLを使用中':
      '保存済みの版(未取得)'
    );
    option.value=choice.url;
    versionSelect.append(option);
  }

  versionSelect.value=choice.mode==='latest'?'latest':choice.url;
  history.replaceChildren();

  for(const file of catalog){
    const item=make('li','history-item');
    item.dataset.url=file.url;
    item.classList.toggle('is-selected',loadedURL===file.url);

    const heading=make('div','history-header');
    const button=make('button','',loadedURL===file.url?'使用中':'この版を使う');
    button.type='button';
    button.addEventListener('click',()=>{void loadData(file.url,'file');});

    heading.append(make('strong','',`バージョン ${file.version}`),button);

    const dates=make('div','history-date');
    dates.dataset.path=file.path;

    item.append(
      heading,
      make('div','history-file',file.name),
      make('div','history-date',captureText(file)),
      dates
    );

    history.append(item);
    renderFileDates(file);
  }
}

function renderFileDates(file,error='') {
  const target=Array.from(history.querySelectorAll('[data-path]'))
    .find(element=>element.dataset.path===file.path);

  if(!target)return;

  const info=dateCache[`${catalogIdentity}/${file.path}/${file.sha}`];

  target.textContent=info?
    `GitHub追加：${dateText(info.added)} ／ 最終変更：${dateText(info.updated)}`:
    error?`公開日時：${error}`:'公開日時を確認中…';
}

function showCatalogError(error) {
  catalogStatus.textContent=`履歴の取得に失敗：${error.message}。読込済みのランキングは引き続き検索できます。`;
}

function refreshCatalog(force=false) {
  if(catalogPromise)return catalogPromise;

  const source=parseRawURL(urlInput.value.trim()||choice.url);
  const generation=++catalogGeneration;

  catalogPromise=(async()=>{
    refresh.disabled=true;
    catalogStatus.textContent='公開されているランキングの版を確認中…';

    try{
      const cached=GM_getValue(CATALOG_KEY,null);
      let files;

      if(
        !force&&
        cached?.identity===source.identity&&
        Date.now()-cached.time<CACHE_TTL&&
        Array.isArray(cached.files)
      ){
        files=cached.files;
      }else{
        const dir=source.dir.split('/').filter(Boolean).map(encodeURIComponent).join('/');
        const result=await requestGitHub(
          `${apiBase(source)}/contents/${dir}?ref=${encodeURIComponent(source.ref)}`
        );

        let entries=result.data;

        if(Array.isArray(entries)&&entries.length>=1000){
          const tree=await requestGitHub(
            `${apiBase(source)}/git/trees/${encodeURIComponent(source.ref)}?recursive=1`
          );
          if(tree.data.truncated){
            throw new Error('全版を確認できませんでした');
          }
          entries=tree.data.tree;
        }

        files=catalogFromEntries(entries,source);
        if(!files.length){
          throw new Error('ランキングの版が見つかりません');
        }

        await safeSave(CATALOG_KEY,{
          identity:source.identity,
          time:Date.now(),
          files
        });
      }

      if(generation!==catalogGeneration)return;

      catalog=files;
      catalogIdentity=source.identity;
      catalogStatus.textContent=`利用できるランキング：${catalog.length}版（新しい版から表示）`;
      renderCatalog();
    }finally{
      refresh.disabled=false;
    }
  })().finally(()=>{
    catalogPromise=null;
  });

  return catalogPromise;
}

async function fileCommitDates(file,source) {
  const base=`${apiBase(source)}/commits?sha=${encodeURIComponent(source.ref)}&path=${encodeURIComponent(file.path)}&per_page=1`;
  const newest=await requestGitHub(base);

  if(!Array.isArray(newest.data)||!newest.data.length){
    throw new Error('コミット履歴なし');
  }

  const updated=newest.data[0].commit?.committer?.date||newest.data[0].commit?.author?.date;
  let added=updated;

  const link=newest.headers.match(/^link:\s*(.+)$/im)?.[1]||'';
  const last=link.split(',')
    .map(part=>part.match(/<([^>]+)>;\s*rel="last"/))
    .find(Boolean)?.[1];

  if(last){
    const lastURL=new URL(last);
    const expected=new URL(base);

    if(lastURL.origin!==expected.origin||lastURL.pathname!==expected.pathname){
      throw new Error('履歴リンクが不正です');
    }

    const oldest=await requestGitHub(lastURL.href);
    added=oldest.data?.[0]?.commit?.committer?.date||oldest.data?.[0]?.commit?.author?.date;
  }

  if(!added||!updated)throw new Error('日時が登録されていません');
  return{added,updated};
}

function hydrateDates() {
  if(!opt.rankDates)return;
  if(datesPromise)return datesPromise;

  const identity=catalogIdentity;
  const files=[...catalog];
  const source=parseRawURL(urlInput.value.trim()||choice.url);

  datesPromise=(async()=>{
    for(const file of files){
      if(catalogIdentity!==identity)break;

      const key=`${identity}/${file.path}/${file.sha}`;

      if(dateCache[key]){
        renderFileDates(file);
        continue;
      }

      try{
        dateCache[key]=await fileCommitDates(file,source);
        await safeSave(DATE_KEY,dateCache);
        renderFileDates(file);
      }catch(error){
        renderFileDates(file,error.message);

        if(Date.now()<apiBlockedUntil){
          for(const remaining of files){
            if(!dateCache[`${identity}/${remaining.path}/${remaining.sha}`]){
              renderFileDates(remaining,'GitHubの取得制限中。後で「履歴を更新」を押してください。');
            }
          }
          break;
        }
      }

      await new Promise(resolve=>window.setTimeout(resolve,300));
    }

    if(catalogIdentity===identity)renderCatalogOptions();
  })().finally(()=>{
    datesPromise=null;
  });

  return datesPromise;
}

function renderCatalogOptions() {
  for(const option of versionSelect.options){
    const file=catalog.find(entry=>entry.url===option.value);
    if(!file)continue;

    const date=dateCache[`${catalogIdentity}/${file.path}/${file.sha}`]?.added;
    option.textContent=versionText(file)+(date?` ／ 公開 ${dateText(date).split(' ')[0]}`:'');
  }
}

async function loadData(url,mode=choice.mode) {
  const generation=++loadGeneration;
  const target=url||urlInput.value.trim();

  try{
    parseRawURL(target);
  }catch(error){
    status.textContent=error.message;
    showDrop();
    return;
  }

  status.textContent='ランキングを読み込み中…';
  load.disabled=true;

  try{
    const{data:bytes}=await requestGitHub(target,'arraybuffer');
    if(!(bytes instanceof ArrayBuffer))throw new Error('不正なバイナリ');

    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=JSON.parse(await new Response(stream).text());

    if(data.format!=='typingtube-rankings'||data.version!==1||!Array.isArray(data.rows)){
      throw new Error('対応していないデータ形式です');
    }

    if(generation!==loadGeneration)return;

    const nextRows=data.rows.filter(row=>
      Array.isArray(row)&&
      typeof row[0]==='string'&&
      Number.isSafeInteger(row[1])&&
      row[1]>0
    );

    rows=nextRows;
    loadedURL=target;

    const file=catalog.find(entry=>entry.url===target);
    const match=parseRawURL(target).path.split('/').pop().match(FILE_PATTERN);

    loadedLabel=file?
      versionText(file):
      match?
        `v${Number(match[1])}`+(target===DEFAULT_DATA_URL?' ／ 2026y/9m/25d 収集':''):
        '個別データ';

    choice={mode,url:target};
    urlInput.value=target;

    await safeSave(STORAGE_KEY,target);
    await safeSave(CHOICE_KEY,choice);

    if(generation!==loadGeneration)return;

    renderCatalog();
    search();
  }catch(error){
    if(generation!==loadGeneration)return;

    status.textContent=`読込失敗：${error.message}`+
      (rows.length?`（${loadedLabel}は引き続き検索できます）`:'');

    renderCatalog();
    showDrop();
  }finally{
    if(generation===loadGeneration)load.disabled=false;
  }
}

function search() {
  results.replaceChildren();
  const terms=normalize(query.value).trim().split(/\s+/).filter(Boolean);

  if(!terms.length){
    if(loadedURL){
      status.textContent=`${loadedLabel}：${rows.length.toLocaleString()}件。曲名を入力してください。`;
    }
    return;
  }

  showDrop();

  if(!loadedURL){
    status.textContent='ランキングを読み込んでから検索できます。⚙で版を選んでください。';
    return;
  }

  let total=0;

  for(const[title,id,rank,level]of rows){
    if(!terms.every(term=>normalize(title).includes(term)))continue;
    total++;
    if(total>MAX_RESULTS)continue;

    const item=make('li','item');
    const info=make('div','meta',
      `譜面ID: ${id}`+
      (Number.isInteger(rank)?` ／ 順位: ${rank}`:'')+
      (level?` ／ 難易度: ${level}`:'')
    );

    const actions=make('div','actions');
    const link=make('a','','譜面を開く');
    link.href=`https://typing-tube.net/movie/show/${id}`;
    link.target='_blank';
    link.rel='noopener noreferrer';

    const copy=make('button','','IDをコピー');
    copy.type='button';
    copy.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(String(id));
        copy.textContent='コピーしました';
      }catch(_){
        copy.textContent='コピーできませんでした';
      }
    });

    actions.append(link,copy);
    item.append(make('div','title',title),info,actions);
    results.append(item);
  }

  status.textContent=`${loadedLabel}：${total}件が一致`+
    (total>MAX_RESULTS?`（先頭${MAX_RESULTS}件を表示）`:'');
}

query.addEventListener('focus',()=>{
  showDrop();
  if(query.value.trim())search();
});

query.addEventListener('input',search);

query.addEventListener('keydown',event=>{
  if(['Enter','Escape'].includes(event.key)){
    event.preventDefault();
    event.stopPropagation();
    if(event.key==='Escape')hideDrop();
    else search();
  }
});

gear.addEventListener('click',toggleSettings);
close.addEventListener('click',hideDrop);

load.addEventListener('click',()=>{
  void loadData(urlInput.value.trim(),'custom');
});

urlInput.addEventListener('keydown',event=>{
  if(event.key==='Enter'){
    event.preventDefault();
    void loadData(urlInput.value.trim(),'custom');
  }
});

versionSelect.addEventListener('change',async()=>{
  const value=versionSelect.value;

  if(value!=='latest'){
    await loadData(value,'file');
    return;
  }

  try{
    await refreshCatalog();
    if(catalog[0])await loadData(catalog[0].url,'latest');
  }catch(error){
    showCatalogError(error);
    renderCatalog();
  }
});

refresh.addEventListener('click',async()=>{
  try{
    await refreshCatalog(true);
    if(choice.mode==='latest'&&catalog[0]?.url!==loadedURL){
      await loadData(catalog[0].url,'latest');
    }
    await hydrateDates();
  }catch(error){
    showCatalogError(error);
  }
});

document.addEventListener('pointerdown',event=>{
  if(open&&!host.contains(event.target))hideDrop();
});

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&open)hideDrop();
});

window.addEventListener('resize',schedulePosition);
window.addEventListener('pageshow',schedulePosition);
window.addEventListener('scroll',e=>{
  if(e.target===document || e.target?.contains?.(anchor))schedulePosition();
},true);
for(const event of ['turbo:load','turbo:render','turbo:frame-load']){
  document.addEventListener(event,schedulePosition);
}
document.addEventListener('turbo:before-cache',hideDrop);
document.addEventListener('transitionend',e=>{
  if(e.target.matches?.('.topbar,.sidebar,.topbar-search,.main,[data-layout-part="topbar"],[data-layout-part="sidebar"],#topbarSearch'))schedulePosition();
});
const observer=new MutationObserver(records=>{
  if(!host.isConnected || (anchor && !anchor.isConnected))return schedulePosition();
  for(const r of records){
    if(r.type==='attributes'){
      if(r.target===document.body || r.target===document.documentElement || r.target===anchor || r.target.closest?.('.topbar'))return schedulePosition();
    }else if([...r.addedNodes].some(n=>n.nodeType===1 && (n.matches(searchAnchor)||n.querySelector(searchAnchor))))return schedulePosition();
  }
});
observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','id']});

renderCatalog();
position();

void(async()=>{
  if(choice.mode!=='latest'){
    await loadData(choice.url,choice.mode);
    return;
  }

  const generation=loadGeneration;

  try{
    await refreshCatalog();
    if(generation===loadGeneration){
      await loadData(catalog[0].url,'latest');
    }
  }catch(error){
    showCatalogError(error);
    if(generation===loadGeneration){
      await loadData(choice.url||DEFAULT_DATA_URL,'latest');
    }
  }
})();
})();
});

((start) => {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})(function startTypingTubeAssist() {
(function startPlaylist(){
  'use strict';
  if(!opt.editor && !opt.roomList && !opt.laterList && !opt.detail && !opt.order && !opt.roomInvite && !opt.fixedRoomChat && !opt.hideSystemRecommend)return;
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',startPlaylist,{once:true});
    return;
  }
  if (window.top !== window || document.documentElement.hasAttribute('data-tt-extended-playlist')) return;
  document.documentElement.setAttribute('data-tt-extended-playlist', TT_RELEASE.version);

  const KEY = 'tt-extended-playlist-v1';
  const HISTORY_KEY = 'tt-extended-playlist-proposal-history-v1';
  const GAP_KEY = 'tt-extended-playlist-proposal-gap-v1';
  const TABS_KEY = 'tt-extended-playlist-tabs-v1';
  const RANDOM_VISIBLE_KEY = 'tt-extended-playlist-random-visible-v1';
  const RANDOM_SETTINGS_KEY = 'tt-extended-playlist-random-settings-v1';
  const ROOM_ORDER_KEY = 'tt-battle-room-panel-order-v1';
  const HISTORY_MAX = 1000;
  const GAP_DEFAULT = 10;
  const SEARCH_DELAY = opt.delay;
  const modernModal='[data-bt-room-target~="songSearchModal"]';
  const MODAL = modernModal+', [data-battle-room-target~="songSearchModal"]';
  const TARGET = name => ['bt-room','battle-room'].map(id=>'[data-'+id+'-target~="'+name+'"]').join(',');
  const ROOM_CONTROLLER = '[data-controller~="bt-room"],[data-controller~="battle-room"]';
  const ROOM_CONTENT = '.room-content,[data-controller~="bt-room"] > header + div,[data-battle-navigation-room] > nav ~ header + div';
  const START_BUTTON=TARGET('startButton')+',[data-action*="bt-room#startGame"],[data-action*="battle-room#startGame"]';
  const INVITE_BUTTON='button[data-action*="bt-room#copyInviteLink"],button[data-action*="battle-room#copyInviteLink"]';
  const ROOM_LOG=TARGET('chatMessages')+',.room-chat-section [role="log"]';
  const ROOM_SECTIONS = [
    ['song', '次の曲', TARGET('songSection')],
    ['players', 'プレイヤー', TARGET('playerList')],
    ['settings', 'ルーム設定', TARGET('settingsSection')+','+TARGET('settingGameModeDisplay')+','+TARGET('settingPlaySpeed')],
    ['handicap', 'ハンデ設定', TARGET('handicapSection')],
    ['spectators', '観戦者欄', `.room-spectator-section, ${TARGET('spectatorList')}`],
    ['chat', 'ルーム内チャット', `.room-chat-section, ${TARGET('chatMessages')}`],
    ['start','ゲーム開始',START_BUTTON]
  ];
  const ROOM_TABS = '.room-search-tabs,'+modernModal+' [role="group"]:has(> button[data-action*="#switchToSearch"])';
  const ROOM_SEARCH_OPENER = '.room-browse-songs-btn,[data-action*="bt-room#openSongSearch"]';
  const LATER_PANEL = '[data-play-later-target~="panel"],[data-pl-list-target~="panel"]';
  const LATER_LIST = '[data-play-later-target~="list"],[data-pl-list-target~="list"]';
  const DETAIL_ADD = '[data-play-later-movie-id-param],[data-pl-list-movie-id-param]';
  const DETAIL_CTA = '[data-movie-detail-target~="ctaSection"],[data-mv-page-target~="ctaSection"]';
  const ROOT = '';
  const VIEWS = [['browse', '選択'], ...(opt.listSearch?[['search', '検索']]:[]), ...(opt.importList||opt.addId||opt.backup||opt.restore?[['more', 'その他']]:[])];
  const mounted = new Map();
  const roomLayouts = new Map();
  let serial = 0;
  let activePicker = null;
  let positioningPicker = false;
  let mounting = false;
  let suspended = false;
  let writes = Promise.resolve();
  let historyWrites = Promise.resolve();
  let historyScope = null;
  let proposalGap = gapValue(GM_getValue(GAP_KEY, GAP_DEFAULT)) ?? GAP_DEFAULT;
  let proposalHistory = [];
  let recentProposals = new Set();

  GM_addStyle(`
    :is(.room-content,[data-tt-order]) > [data-tt-room-panel] { position: relative; }
    :is(.room-content,[data-tt-order]) > [data-tt-room-panel] > :is(.room-section-title, [data-battle-room-target~="spectatorList"]) { padding-inline-end: 4.75rem; }
    :is(.room-content,[data-tt-order]) > [data-tt-room-panel] > .tt-room-order-controls { position: absolute; inset-block-start: .5rem; inset-inline-end: .6rem; display: flex; gap: .25rem; }
    :is(.room-content,[data-tt-order]) .tt-room-move { box-sizing: border-box; display: inline-grid; place-items: center; inline-size: 1.9rem; block-size: 1.9rem; padding: 0; border: 1px solid color-mix(in srgb, currentColor 38%, transparent); border-radius: .35rem; background: transparent; color: inherit; font: inherit; font-size: 1rem; font-weight: 600; line-height: 1; cursor: pointer; }
    :is(.room-content,[data-tt-order]) .tt-room-move:enabled:hover { background: color-mix(in srgb, currentColor 12%, transparent); }
    :is(.room-content,[data-tt-order]) .tt-room-move:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    :is(.room-content,[data-tt-order]) .tt-room-move:disabled { opacity: .32; cursor: default; }
    .tt-pl-modal[data-tt-pl-room-open] :is([data-battle-room-target~="songSearchPane"], [data-battle-room-target~="songSearchStatus"], [data-battle-room-target~="songSearchResults"], .room-search-status, .room-search-results) { display: none !important; }
    .tv-modal-content[data-tt-pl-wide] { box-sizing: border-box; width: min(${opt.listWidth}px, calc(100vw - 24px)) !important; max-width: 100% !important; min-width: 0; }
    .tv-modal-content[data-tt-pl-wide] .tv-modal-body { min-width: 0; }
    .tv-modal-content[data-tt-pl-wide]:is([data-tt-pl-room-open], [data-tt-pl-room-open] *) { display: flex; flex-direction: column; max-height: calc(100vh - 24px) !important; max-height: calc(100dvh - 24px) !important; overflow: hidden; }
    .tv-modal-content[data-tt-pl-wide]:is([data-tt-pl-room-open], [data-tt-pl-room-open] *) > .tv-modal-header { flex: none; }
    .tv-modal-content[data-tt-pl-wide]:is([data-tt-pl-room-open], [data-tt-pl-room-open] *) > .tv-modal-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior-y: contain; }
    [data-battle-navigation-room] [data-tt-order],[data-controller~="bt-room"] > [data-tt-order]{display:flex;flex-direction:column}
    /* DOM 順に依存するサイトの装飾を保ち、後から届く広告にも同じ順序を適用する。 */
    [data-tt-order] > :is([data-controller~="ad-refresh"],div:has([data-controller~="ad-refresh"]),[data-controller~="lv-slide"]),
    [data-tt-order] > footer ~ div:not([data-tt-room-panel],[data-bt-room-target]) {order:100!important}
    [data-tt-order] > footer:not([data-tt-room-panel]){order:8}
    [data-tt-order] > footer[data-tt-room-panel="start"]{padding-inline-end:4.8rem;min-height:2.8rem;align-items:stretch}
    [data-tt-order] > footer[data-tt-room-panel="start"] > .tt-room-order-controls{inset-block-start:.4rem;inset-inline-end:.45rem}
    [data-tt-order] > footer[data-tt-room-panel="start"]:not(:has(>button:not(.is-hidden,[hidden]))) {display:none}
    [data-tt-invite-slot]{display:none!important}
    [data-battle-navigation-room][data-controller~="bt-room"] > nav ~ header:has(> [data-tt-invite]) {
      display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:.6rem;align-items:center;
    }
    [data-controller~="bt-room"] > header > [data-tt-invite]{grid-column:3}
    [data-controller~="bt-room"] > header > [data-tt-invite] + button{grid-column:4}
    [data-controller~="bt-room"] > header:has(> [data-tt-invite]) > h1{min-width:0;overflow-wrap:anywhere}
    [data-controller~="bt-room"] > header > button[data-tt-invite] {margin-inline-start:auto}
    [data-controller~="bt-room"] > header > button[data-tt-invite]::before {content:none}
    [data-controller~="bt-room"] > header > button[data-tt-invite] > i:empty::before {content:"\\f470";font-family:bootstrap-icons}
    [data-controller~="bt-room"] > header > [data-tt-invite] + button {margin-left:0}
    @media(max-width:640px){
      [data-battle-navigation-room][data-controller~="bt-room"] > nav ~ header:has(> [data-tt-invite]) {grid-template-columns:minmax(0,1fr) auto;gap:.4rem}
      [data-controller~="bt-room"] > header > [data-tt-invite]{grid-column:1;grid-row:2;justify-self:end}
      [data-controller~="bt-room"] > header > [data-tt-invite] + button{grid-column:2;grid-row:2;justify-self:start}
      [data-controller~="bt-room"] > header:has(> [data-tt-invite]) > span {padding-inline:.4rem;font-size:.78rem}
      [data-controller~="bt-room"] > header:has(> [data-tt-invite]) > button {padding:.4rem .55rem;white-space:nowrap}
    }
    [data-controller~="bt-room"] [data-bt-room-target~="chatMessages"][data-tt-fixed-log],
    [data-tt-fixed-log][role="log"],[data-battle-room-target~="chatMessages"][data-tt-fixed-log] {
      height:var(--tt-room-log-height);min-height:${roomHeightMin}px;max-height:${roomHeightMax}px;
      box-sizing:border-box;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere;resize:vertical;scrollbar-gutter:stable;
    }
    .tt-room-height-controls{display:inline-flex;align-items:center;gap:.2rem;margin-inline-start:.5rem;vertical-align:middle;flex-wrap:nowrap}
    .tt-room-height-controls button{border:1px solid var(--border-color,#8886);border-radius:.35rem;background:var(--card-bg,transparent);color:var(--text-primary,inherit);cursor:pointer;font:inherit;font-size:.8rem;font-weight:500;line-height:1.25;padding:.2rem .35rem;min-height:1.65rem}
    .tt-room-height-controls button:hover:not(:disabled){color:var(--accent,#ec882b)}
    .tt-room-height-controls button:disabled{opacity:.4;cursor:default}
    .tt-room-height-controls button::before{content:none!important}
    [data-tt-order]>[data-tt-room-panel="chat"]>h2:has(.tt-room-height-controls){flex-wrap:wrap}
    ${opt.hideSystemRecommend?'[data-controller~="bt-room"] [data-bt-room-target~="systemRecommend"],[data-controller~="battle-room"] [data-battle-room-target~="systemRecommend"]{display:none!important}':''}
    [data-tt-order]>[data-tt-room-panel] > :is(h2,[data-bt-room-target~="spectatorList"]){padding-inline-end:4.8rem}
    [data-tt-order]>[data-tt-room-panel] > .tt-room-order-controls{z-index:2}
    [data-tt-order] .tt-room-order-controls button.tt-room-move::before{content:none!important}
    .tt-pl-modal [data-tt-song-tabs]{display:flex;align-items:stretch;flex-wrap:wrap;min-width:0}
    .tt-pl-modal [data-tt-song-tabs]>button{min-width:0;flex:1 1 0;white-space:normal}
    .tt-pl-modal [data-tt-song-tabs]>.tt-pl-tab::before{content:none!important}
    .tt-pl-modal [data-tt-song-tabs]>.tt-pl-tab[aria-pressed=true]{color:var(--accent,#f48e42);box-shadow:inset 0 -2px currentColor}
    .tt-pl-modal[data-tt-pl-room-open] [data-tt-song-tabs]~:not([data-tt-pl-room-panel]){display:none!important}
    .tt-pl-modal[role=dialog]>[data-tt-pl-wide]:last-child{box-sizing:border-box;width:min(${opt.listWidth}px,calc(100vw - 24px))!important;max-width:100%!important;max-height:calc(100dvh - 24px)!important;overflow:auto}
    .tt-pl-modal[role=dialog]>[data-tt-pl-wide]>header{position:sticky;top:0;z-index:3;background:var(--card-bg,Canvas)}
    .tt-pl-modal[role=dialog] .tt-pl-panel input[type=checkbox]{width:auto;height:auto;margin:0 .25em 0 0;accent-color:var(--accent,#ed8135)}
    .tt-pl-modal[role=dialog] .tt-pl-panel select{width:auto}
    .tt-pl-standard[data-tt-pl-show-saved] > :is([data-pl-list-target~="list"],[data-pl-list-target~="emptyMsg"],div:nth-child(2):has([data-pl-list-target~="sortBtn"])){display:none!important}
    .tt-pl-standard[data-tt-pl-show-saved] [data-pl-list-target~="count"]{display:none!important}
    .tt-pl-standard[data-pl-list-target~="panel"] .tt-pl-panel{min-height:0;overflow:auto;overscroll-behavior:contain}
    .tt-pl-standard[data-pl-list-target~="panel"] .tt-pl-nav{flex:none}
    .tt-pl-panel .room-search-result-title{font-weight:600}
    .tt-pl-panel .room-search-result-meta{font-size:.85em;color:var(--text-muted,inherit)}
    .tt-pl-panel .room-search-result-row{border-bottom:1px solid var(--tt-pl-line)}
    .tt-pl-panel [data-tt-pl-propose]{padding-block:.35rem;border:0;border-radius:.45rem;font:inherit;cursor:pointer;background:var(--accent,#ed8135);color:var(--text-on-accent,#24170c)}
    .tt-pl-panel [data-tt-pl-propose].proposed{background:var(--success-green,#46815a)}
    .tt-pl-modal .room-search-tabs { flex-wrap: wrap; min-width: 0; }
    .tt-pl-modal .room-search-tabs > .room-search-tab { flex: 1 1 0; min-width: 0; white-space: normal; padding-inline: clamp(.25rem, 1vw, .8rem); }
    .tt-pl-standard[data-tt-pl-show-saved] :is([data-play-later-target~="list"], [data-play-later-target~="emptyMsg"], [data-play-later-target~="sortBtn"], [data-play-later-target~="count"], [data-action~="click->play-later#clearAll"], [data-action~="play-later#clearAll"]) { display: none !important; }
    dialog.tt-pl-editor { box-sizing:border-box;width:min(1200px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);margin:auto;padding:0;overflow:hidden;background:var(--card-bg,Canvas);color:var(--text-primary,CanvasText);border:1px solid var(--border-color,#8886);border-radius:.85rem;box-shadow:0 1rem 4rem #0006; }
    dialog.tt-pl-editor[open] { display:flex;flex-direction:column; }
    dialog.tt-pl-editor::backdrop { background:#0009; }
    html:has(dialog.tt-pl-editor[open]) { overflow:hidden; }
    .tt-pl-editor-head { display:flex;flex:none;align-items:center;justify-content:space-between;gap:1rem;padding:.65rem 1rem;border-bottom:1px solid var(--border-color,#8886); }
    .tt-pl-editor-close { color:inherit;font:inherit;font-size:1.5rem;border:0;background:transparent;cursor:pointer;line-height:1;width:2rem;height:2rem;border-radius:.4rem; }
    .tt-pl-editor-close:hover { background:var(--hover-bg,#8883); }
    .tt-pl-editor-body { padding:1rem;min-height:0;overflow:auto;overscroll-behavior:contain; }
    .tt-pl-editor .tt-pl-list { max-height:58dvh; }
    .tt-pl-editor input.form-input { background:var(--bg-secondary,Canvas);color:inherit;border:1px solid var(--tt-pl-line);border-radius:.4rem;padding:.45rem .6rem;font:inherit; }
    .tt-pl-editor .room-search-result-title { font-weight:600; }
    .tt-pl-editor .room-search-result-meta { color:var(--text-muted,inherit);font-size:.85em; }
    .tt-pl-editor .room-search-result-row { border-bottom:1px solid var(--tt-pl-line); }
    .tt-pl-nav { display: flex; flex-wrap: wrap; gap: .4rem; padding: .45rem .65rem; }
    .tt-pl-tab[aria-pressed="true"], .tt-pl-nav .tt-pl-btn[aria-pressed="true"] { font-weight: 700; }
    .tt-pl-panel { --tt-pl-line: color-mix(in srgb, currentColor 22%, transparent); --tt-pl-fill: color-mix(in srgb, currentColor 7%, transparent); display: grid; grid-template-columns: minmax(0, 1fr); gap: .65rem; min-width: 0; }
    .tt-pl-panel[hidden], .tt-pl-panel [hidden] { display: none !important; }
    .tt-pl-panel .tt-pl-tabs { display: grid; grid-template-columns: repeat(${VIEWS.length}, minmax(0, 1fr)); gap: .25rem; padding: .2rem; border-radius: .5rem; background: var(--tt-pl-fill); }
    .tt-pl-panel .tt-pl-tabs .tt-pl-btn { border-color: transparent; min-width: 0; padding-inline: .25rem; }
    .tt-pl-panel .tt-pl-tabs .tt-pl-btn[aria-selected="true"] { border-color: var(--tt-pl-line); background: var(--tt-pl-fill); box-shadow: inset 0 -2px #dc7935; font-weight: 700; }
    .tt-pl-standard .tt-pl-panel, .tt-pl-detail .tt-pl-panel { padding: .6rem; }
    .tt-pl-detail { margin: .45rem 0; }
    .tt-pl-panel-content { display: grid; grid-template-columns: minmax(0, 1fr); gap: .55rem; min-width: 0; }
    .tt-pl-panel .tt-pl-toolbar { display: flex; flex-wrap: wrap; gap: .4rem; align-items: center; }
    .tt-pl-panel .tt-pl-toolbar input[type="search"] { flex: 1 1 10rem; min-width: 0; }
    .tt-pl-panel .tt-pl-list { max-height: min(48vh, 26rem); overflow: auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: .3rem; min-width: 0; }
    .tt-pl-panel .tt-pl-song-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: .3rem; }
    .tt-pl-panel .tt-pl-list .room-search-result-row { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; padding: .4rem; min-width: 0; }
    .tt-pl-panel .tt-pl-list .tt-pl-song-actions { min-width: 0; max-width: 100%; margin-inline-start: auto; justify-content: flex-end; }
    .tt-pl-panel .tt-pl-list .room-search-result-info { flex: 1 1 8rem; min-width: 0; }
    .tt-pl-panel .room-search-result-thumb img { display: block; width: 68px; aspect-ratio: 16 / 9; object-fit: cover; }
    .tt-pl-panel .room-search-result-title { overflow-wrap: anywhere; }
    .tt-pl-panel .room-search-result-meta { display: flex; flex-wrap: wrap; gap: .45em; }
    .tt-pl-panel .tt-pl-choices label { display: flex; align-items: baseline; gap: .5rem; padding: .25rem; min-width: 0; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-choices input { flex: none; }
    :is(.tt-pl-panel, .tt-pl-nav, .tt-pl-detail) .tt-pl-btn { cursor: pointer; background: transparent; color: inherit; border: 1px solid currentColor; border-radius: .35rem; padding: .3rem .55rem; font: inherit; text-decoration: none; }
    .tt-pl-panel .tt-pl-btn:disabled { opacity: .55; cursor: default; }
    .tt-pl-panel .tt-pl-toolbar .tt-pl-btn.tt-pl-random-toggle { margin-inline-start: auto; border-color: #f59d4e; background: #f59d4e; color: #211508; font-weight: 700; }
    .tt-pl-panel .tt-pl-toolbar .tt-pl-btn.tt-pl-random-toggle:hover { background: #ffbb7f; }
    .tt-pl-panel .tt-pl-toolbar .tt-pl-btn.tt-pl-random-toggle:focus-visible { outline: 2px solid #f59d4e; outline-offset: 2px; }
    .tt-pl-panel .tt-pl-song-actions :is(.tt-pl-btn.tt-pl-register, [data-tt-pl-propose]) { box-sizing: border-box; flex: 0 0 4.75em; inline-size: 4.75em; padding-inline: .25em; white-space: nowrap; }
    .tt-pl-panel .tt-pl-select { appearance: auto; padding: .3rem .35rem; white-space: nowrap; max-width: 100%; }
    .tt-pl-panel .tt-pl-select option { color: CanvasText; background: Canvas; }
    .tt-pl-panel .tt-pl-btn.tt-pl-icon { display: inline-flex; align-items: center; justify-content: center; gap: .18rem; min-width: 2.1rem; min-height: 2.1rem; border-color: var(--tt-pl-line); padding: .2rem .38rem; }
    .tt-pl-panel .tt-pl-btn.tt-pl-icon:hover, .tt-pl-panel .tt-pl-btn.tt-pl-icon[aria-expanded="true"] { background: var(--tt-pl-fill); border-color: currentColor; }
    .tt-pl-panel .tt-pl-btn.tt-pl-trash:hover { color: var(--danger-color, #dd533e); }
    .tt-pl-panel .tt-pl-breadcrumb { display: flex; align-items: baseline; flex-wrap: wrap; gap: .25rem .4rem; min-width: 0; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-breadcrumb [aria-current="location"] { font-weight: 700; }
    .tt-pl-panel .tt-pl-folder-row { display: flex; align-items: center; justify-content: space-between; gap: .5rem; padding: .3rem .45rem; border-bottom: 1px solid var(--tt-pl-line); min-width: 0; }
    .tt-pl-panel .tt-pl-folder-name { display: flex; gap: .4rem; min-width: 0; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-folder-row button { flex: none; }
    .tt-pl-panel .tt-pl-picker { box-sizing: border-box; display: grid; gap: .45rem; flex: 1 1 100%; width: 100%; min-width: 0; padding: .6rem; border: 1px solid var(--tt-pl-line); border-radius: .45rem; background: var(--tt-pl-fill); }
    .tt-pl-panel .tt-pl-picker-children { display: grid; gap: .2rem; max-height: min(28vh, 13rem); overflow: auto; }
    .tt-pl-panel .tt-pl-picker-nav { display: flex; align-items: center; gap: .45rem; min-width: 0; }
    .tt-pl-panel .tt-pl-picker-nav button { flex: none; }
    .tt-pl-panel .tt-pl-picker-path { min-width: 0; overflow-wrap: anywhere; font-weight: 700; }
    .tt-pl-panel.tt-pl-flyout { position: fixed; inset: auto; z-index: 2147483000; box-sizing: border-box; width: min(320px, calc(100vw - 16px)); min-height: 0; margin: 0; padding: .55rem; gap: .4rem; overflow: auto; align-content: start; border: 1px solid #68646e; border-radius: .55rem; background: #222126; color: #f5f3f6; color-scheme: dark; box-shadow: 0 .35rem 1.2rem #0008; }
    .tt-pl-panel.tt-pl-flyout[data-tt-pl-above] { transform: translateY(-100%); }
    .tt-pl-panel.tt-pl-flyout .tt-pl-btn { font-size: .9em; }
    .tt-pl-panel.tt-pl-flyout .tt-pl-picker-children { max-height: min(30vh, 10rem); }
    .tt-pl-panel .tt-pl-random-panel { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr)); align-items: start; gap: .6rem 1rem; min-width: 0; padding: .5rem .6rem; border: 1px solid var(--tt-pl-line); border-radius: .4rem; }
    .tt-pl-panel :is(.tt-pl-random-options, .tt-pl-random-results) { display: grid; grid-template-columns: minmax(0, 1fr); gap: .4rem; min-width: 0; }
    .tt-pl-panel .tt-pl-random-results { padding: .4rem; border: 1px solid var(--tt-pl-line); border-radius: .35rem; }
    .tt-pl-panel .tt-pl-random-title { margin: 0; padding: .15rem .25rem; font-size: .95em; }
    .tt-pl-panel .tt-pl-list.tt-pl-random-list { max-height: min(34vh, 18rem); overscroll-behavior-y: contain; }
    .tt-pl-panel .tt-pl-random-list .tt-pl-song-actions { gap: .3rem; }
    .tt-pl-panel .tt-pl-random-list a.room-search-result-title { display: block; color: inherit; text-decoration: none; }
    .tt-pl-panel .tt-pl-random-list a.room-search-result-title:hover { text-decoration: underline; }
    .tt-pl-panel .tt-pl-random-list .tt-pl-thumb-empty { display: grid; width: 68px; aspect-ratio: 16 / 9; place-items: center; border-radius: .3rem; background: var(--tt-pl-fill); }
    .tt-pl-panel .tt-pl-random-check { display: inline-flex; align-items: center; gap: .35rem; min-width: 0; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-random-check input { flex: none; }
    .tt-pl-panel .tt-pl-random-count { display: inline-flex; gap: .35rem; align-items: center; }
    .tt-pl-panel .tt-pl-random-count input { box-sizing: border-box; width: 5.5rem; padding: .3rem; }
    .tt-pl-modal[role="dialog"] .tt-pl-panel>.tt-pl-panel-content { max-height:none;overflow:visible;margin-top:0; }
    .tt-pl-modal[role="dialog"] .tt-pl-panel [role="status"] { padding:0;text-align:start;margin:0; }
    .tt-pl-panel .tt-pl-random-sources { display:grid;grid-template-columns:minmax(0,1fr);gap:.36rem;min-width:0; }
    .tt-pl-panel .tt-pl-source-caption { font-size:.9em; }
    .tt-pl-panel .tt-pl-source-list { display:block;min-width:0;max-height:clamp(8rem,23dvh,16rem);overflow:auto;overscroll-behavior-y:contain;border:1px solid var(--tt-pl-line);border-radius:.45rem;scrollbar-gutter:stable; }
    .tt-pl-panel .tt-pl-source-list .tt-pl-folder-row { box-sizing:border-box;min-height:2.35rem;padding:.18rem .5rem;gap:.35rem; }
    .tt-pl-panel .tt-pl-source-list .tt-pl-folder-row:last-child { border-bottom:0; }
    .tt-pl-panel .tt-pl-source-list .tt-pl-folder-row:has(input:checked) { background:var(--tt-pl-fill); }
    .tt-pl-panel .tt-pl-source-list .tt-pl-btn { font-size:.84em;padding:.18rem .48rem; }
    .tt-pl-panel .tt-pl-random-panel label.tt-pl-random-check { display:flex;align-items:center;margin:0;min-height:1.9rem;gap:.45rem;min-width:0;cursor:pointer;color:inherit; }
    .tt-pl-panel .tt-pl-source-list label.tt-pl-random-check { flex:1; }
    .tt-pl-panel .tt-pl-random-panel label.tt-pl-random-check>input[type="checkbox"] { display:inline-block;appearance:auto;width:1.05rem;height:1.05rem;visibility:visible;opacity:1;flex:none;margin:0;padding:0;position:static;cursor:pointer;accent-color:var(--accent,#ed8135); }
    .tt-pl-panel .tt-pl-random-panel label.tt-pl-random-check>input:focus-visible { outline:2px solid var(--accent,#ed8135);outline-offset:2px; }
    .tt-pl-panel .tt-pl-random-check>span { min-width:0;overflow-wrap:anywhere; }
    .tt-pl-modal .tt-pl-played { min-width:0; }
    .tt-pl-modal .tt-pl-played .tt-pl-list { display:block;max-height:min(60dvh,38rem);overscroll-behavior-y:contain; }
    .tt-pl-modal .tt-pl-played .tt-pl-toolbar>strong { margin-inline-end:auto;font-size:.94em; }
    .tt-pl-modal .tt-pl-played .tt-pl-when { display:block;color:var(--accent,#ed8135);font-size:.82em;font-variant-numeric:tabular-nums; }
    .tt-pl-modal .tt-pl-played .tt-pl-status { overflow-wrap:anywhere; }
    .tt-pl-modal .tt-pl-played .tt-pl-more-pages { justify-self:center; }
    .tt-pl-modal .tt-pl-played .tt-pl-btn:enabled:hover { background:var(--tt-pl-fill); }
    @media(max-width:650px) {
      .tt-pl-modal [data-tt-song-tabs]>button,.tt-pl-modal .room-search-tabs>.room-search-tab { flex:1 1 46%;font-size:.84rem;padding:.5rem .2rem; }
    }
    .tt-pl-panel .tt-pl-history-actions { display: flex; align-items: stretch; gap: .35rem; }
    .tt-pl-panel .tt-pl-history-actions .tt-pl-btn { line-height: 1.3; font-size: .85em; padding: .32rem .45rem; }
    .tt-pl-panel .tt-pl-history-list { max-height: 8rem; overflow: auto; margin-block: .2rem; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: .45rem; }
    .tt-pl-panel .tt-pl-more .tt-pl-btn { text-align: start; }
    .tt-pl-panel .tt-pl-note { margin: 0; font-size: .85em; overflow-wrap: anywhere; }
    .tt-pl-panel .tt-pl-status:empty { display: none; }
    .tt-pl-panel input[type="file"] { display: none; }
  `);

  function el(tag, cls = '', label) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label !== undefined) node.textContent = label;
    return node;
  }

  function button(label, action, cls = 'tt-pl-btn') {
    const node = el('button', cls, label);
    node.type = 'button';
    if (action) node.addEventListener('click', action);
    return node;
  }

  function iconButton(label, icon, action, extra = '') {
    const node = button(undefined, action, `tt-pl-btn tt-pl-icon ${extra}`);
    node.setAttribute('aria-label', label);
    node.title = label;
    icon.setAttribute('aria-hidden', 'true');
    node.append(icon);
    return node;
  }

  function emptyDb() {
    return { format: 'tt-extended-playlist', version: 1, folders: [], songs: [] };
  }

  function textValue(value, limit) {
    return typeof value === 'string' ? value.trim().slice(0, limit) : '';
  }

  function movieId(value) {
    const id = typeof value === 'number' || typeof value === 'string' ? String(value).trim() : '';
    return /^[1-9]\d{0,14}$/.test(id) ? id : '';
  }

  function thumbUrl(value) {
    if (typeof value !== 'string' || value.length > 500) return '';
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password &&
          ['i.ytimg.com', 'img.youtube.com', 'd2kibbevux4y1g.cloudfront.net'].includes(url.hostname)) return url.href;
    } catch {}
    return '';
  }

  function positiveNumber(value, limit = Number.MAX_SAFE_INTEGER) {
    if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= limit ? n : null;
  }

  function movie(raw) {
    const id = movieId(raw?.id);
    if (!id) return null;
    const vid = textValue(raw.video_id, 30);
    return {
      id,
      title: textValue(raw.title, 500) || `譜面 ${id}`,
      channel_name: textValue(raw.creator_name, 200) || textValue(raw.channel_name, 200),
      video_id: /^[A-Za-z0-9_-]{11}$/.test(vid) ? vid : '',
      thumbnail_url: thumbUrl(raw.thumbnail_url),
      level: positiveNumber(raw.level, 100),
      sec: positiveNumber(raw.sec),
      play_count: positiveNumber(raw.play_count),
      line_count: positiveNumber(raw.line_count),
      total_type_roma: positiveNumber(raw.total_type_roma),
      type_per_min: positiveNumber(raw.type_per_min)
    };
  }

  function moviesFrom(payload) {
    const source = Array.isArray(payload) ? payload : payload?.movies;
    if (!Array.isArray(source)) throw new Error('曲一覧の形式を読み取れませんでした。');
    return [...new Map(source.map(movie).filter(Boolean).map(song => [song.id, song])).values()];
  }

  function storeSong(db, song, dest = ROOT) {
    needFolder(db, dest);
    let target = db.songs.find(s => s.id === song.id);
    if (!target) {
      target = { ...song, folders: [], savedAt: Date.now() };
      db.songs.push(target);
    } else {
      for (const [key, value] of Object.entries(movie(song))) {
        if (value == null || value === '' || (key === 'title' && value === `譜面 ${song.id}`)) continue;
        target[key] = value;
      }
    }
    if (dest && !target.folders.includes(dest)) target.folders.push(dest);
    return target;
  }

  function validate(raw) {
    if (raw?.format !== 'tt-extended-playlist' || raw.version !== 1 ||
        !Array.isArray(raw.folders) || !Array.isArray(raw.songs)) {
      throw new Error('タイプエラー　拡張プレイリストのバックアップ形式を確認してください。');
    }
    const folders = new Map();
    for (const f of raw.folders) {
      const name = textValue(f?.name, 80);
      if (!f || typeof f.id !== 'string' || !/^f-[a-zA-Z0-9-]{1,80}$/.test(f.id) ||
          folders.has(f.id) || !name || typeof f.parent !== 'string') {
        throw new Error('フォルダの情報が不正です。');
      }
      folders.set(f.id, { id: f.id, parent: f.parent, name });
    }
    for (const f of folders.values()) {
      const seen = new Set([f.id]);
      let parent = f.parent;
      while (parent !== ROOT) {
        if (!folders.has(parent) || seen.has(parent)) throw new Error('フォルダの階層が不正です。');
        seen.add(parent);
        parent = folders.get(parent).parent;
      }
    }
    const songs = new Map();
    for (const rawSong of raw.songs) {
      const song = movie(rawSong);
      if (!song || songs.has(song.id) || !Array.isArray(rawSong.folders) ||
          rawSong.folders.some(id => !folders.has(id))) throw new Error('譜面の登録情報が不正です。');
      songs.set(song.id, { ...song, folders: [...new Set(rawSong.folders)],
        savedAt: Number.isFinite(rawSong.savedAt) ? rawSong.savedAt : 0 });
    }
    return { ...emptyDb(), folders: [...folders.values()], songs: [...songs.values()] };
  }

  const songInfo=new Map();
  const fetching=new Map(),retryAt=new Map(),queue=[];
  let running=0,pauseUntil=0;
  function cacheMovie(value){
    const m=movie(value);
    if(!m || (m.title==='譜面 '+m.id && !m.video_id && !m.thumbnail_url))return;
    const info={...songInfo.get(m.id)};
    for(const [k,v] of Object.entries(m))if(v!=null && v!=='' && (k!=='title'||v!=='譜面 '+m.id))info[k]=v;
    songInfo.set(m.id,info);
  }
  function compact(db){
    return {...emptyDb(),folders:db.folders,songs:db.songs.slice().sort((a,b)=>a.savedAt-b.savedAt).map(({id,folders})=>({id,folders}))};
  }
  function migrateStorage(){
    const old=GM_getValue(KEY,null);
    if(old?.songs?.some?.(s=>s && Object.keys(s).some(k=>k!=='id' && k!=='folders'))){
      const checked=validate(old);
      const next=compact(checked);
      validate(next);
      checked.songs.forEach(cacheMovie);
      if(JSON.stringify(old)===JSON.stringify(GM_getValue(KEY,null)))GM_setValue(KEY,next);
    }
    const history=GM_getValue(HISTORY_KEY,null);
    if(history?.entries?.some?.(s=>s?.title!=null) && movieId(history.roomId) && history.entries.every(s=>movieId(s?.id))){
      history.entries.forEach(s=>{if(!songInfo.has(String(s.id)))cacheMovie(s);});
      if(JSON.stringify(history)===JSON.stringify(GM_getValue(HISTORY_KEY,null)))GM_setValue(HISTORY_KEY,{roomId:String(history.roomId),entries:history.entries.map(s=>({id:String(s.id)}))});
    }
  }
  function pump(){
    while(running<3 && queue.length){
      const job=queue.shift(),{id,resolve,ctx}=job;
      if(!job.active.some(fn=>fn()) || pauseUntil>Date.now()){
        fetching.delete(id);resolve(null);continue;
      }
      running++;
      (async()=>{
        try{
          const matches=await searchSongs(ctx,id,typeof AbortSignal!=='undefined' && AbortSignal.timeout?AbortSignal.timeout(12000):undefined);
          const found=matches.find(s=>s.id===id);
          if(found)cacheMovie(found);
        }catch(error){
          if(/HTTP 429/.test(error.message))pauseUntil=Date.now()+60000;
        }finally{
          if(!songInfo.has(id))retryAt.set(id,Date.now()+60000);
          fetching.delete(id);running--;resolve(songInfo.get(id));pump();
        }
      })();
    }
  }
  function requestInfo(ctx,song,anchor,apply){
    const id=song.id;
    const alive=()=>anchor.isConnected && !ctx.panel.hidden && !ctx.host.hidden && !ctx.host.classList.contains('is-hidden');
    if(songInfo.has(id)){Object.assign(song,songInfo.get(id));apply();return;}
    if(retryAt.get(id)>Date.now() || pauseUntil>Date.now())return;
    let job=fetching.get(id);
    if(!job){
      job={id,ctx,active:[]};
      job.promise=new Promise(resolve=>{job.resolve=resolve;});
      fetching.set(id,job);queue.push(job);
    }
    job.active.push(alive);
    job.promise.then(info=>{
      if(!info || !anchor.isConnected)return;
      Object.assign(song,info);apply();
    });
    queueMicrotask(pump);
  }
  function hydrateRow(ctx,song,row,preview=false){
    if(songInfo.has(song.id)){
      Object.assign(song,songInfo.get(song.id));
    }
    const load=()=>requestInfo(ctx,song,row,()=>{
      const fresh=songCard(song,preview).row;
      const actions=row.querySelector('.tt-pl-song-actions');
      if(!actions)return;
      for(const e of row.querySelectorAll('.room-search-result-thumb,.room-search-result-info'))e.remove();
      for(const e of fresh.querySelectorAll('.room-search-result-thumb,.room-search-result-info'))row.insertBefore(e,actions);
      for(const e of actions.querySelectorAll('[aria-label],[title]'))for(const attr of ['title','aria-label']){
        const v=e.getAttribute(attr);
        if(v?.includes('譜面 '+song.id))e.setAttribute(attr,v.replace('譜面 '+song.id,()=>song.title));
      }
    });
    if(songInfo.has(song.id) && row.querySelector('.room-search-result-title')?.textContent===song.title)return;
    if(typeof IntersectionObserver!=='function'){queueMicrotask(load);return;}
    if(!ctx.lazy){
      ctx.loaders=new WeakMap();
      ctx.lazy=new IntersectionObserver((items,observer)=>{
        for(const entry of items)if(entry.isIntersecting){
          observer.unobserve(entry.target);ctx.loaders.get(entry.target)?.();
        }
      },{rootMargin:'200px 0px'});
    }
    ctx.loaders.set(row,load);ctx.lazy.observe(row);
  }
  try{migrateStorage();}catch(error){console.warn('プレイリストの軽量化を見送りました。',error);}

  function readDb() {
    const raw = GM_getValue(KEY, null);
    if(raw===null)return emptyDb();
    const db=validate(raw);
    db.songs.forEach((s,i)=>{
      if(s.title!=='譜面 '+s.id)cacheMovie(s);
      Object.assign(s,songInfo.get(s.id));
      if(!s.savedAt)s.savedAt=i+1;
    });
    return db;
  }

  function change(fn) {
    const task = writes.then(async () => {
      const db = readDb();
      const next=validate(fn(db) ?? db);
      next.songs.forEach(cacheMovie);
      await GM_setValue(KEY, compact(next));
      redrawAll();
    });
    writes = task.catch(() => {});
    return task;
  }

  function trailOf(db, id) {
    const trail = [];
    const folders = new Map(db.folders.map(f => [f.id, f]));
    while (folders.has(id)) {
      const folder = folders.get(id);
      trail.push(folder);
      id = folder.parent;
    }
    return trail.reverse();
  }

  function pathOf(db, id) {
    return trailOf(db, id).map(folder => folder.name).join(' ／ ');
  }

  function children(db, parent) {
    return db.folders.filter(f => f.parent === parent).sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  }

  function sameName(db, parent, name, except) {
    return db.folders.some(f => f.parent === parent && f.id !== except && f.name === name);
  }

  function needFolder(db, id) {
    if (id !== ROOT && !db.folders.some(f => f.id === id)) throw new Error('フォルダが見つかりません。');
  }

  function say(ctx, message) {
    const status = ctx.played && !ctx.played.panel.hidden ? ctx.played.status : ctx.status;
    status.textContent = message;
  }

  function report(ctx, error) {
    say(ctx, error?.message || '操作に失敗しました。');
  }

  function act(ctx, fn) {
    return async event => {
      try { await fn(event); } catch (error) { report(ctx, error); }
    };
  }

  function gapValue(value) {
    if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 && n <= HISTORY_MAX ? n : null;
  }

  function historyValue(value) {
    return !Array.isArray(value) ? [] : value.slice(-HISTORY_MAX).flatMap(entry => {
      const id = movieId(entry?.id);
      return id ? [{ id, title: songInfo.get(id)?.title || textValue(entry.title, 500) || `譜面 ${id}` }] : [];
    });
  }

  function historyState(value) {
    return { roomId: movieId(value?.roomId), entries: historyValue(value?.entries) };
  }

  function useHistoryRoom(roomId) {
    if (roomId === (historyScope?.roomId || '')) return;
    const previous = historyScope;
    const saved = historyState(GM_getValue(HISTORY_KEY, null));
    historyScope = roomId ? { roomId } : null;
    const restore = roomId && !previous && saved.roomId === roomId;
    proposalHistory = restore ? saved.entries : [];
    if (roomId && !restore) GM_setValue(HISTORY_KEY, { roomId, entries: [] });
    refreshHistory();
  }

  function recentProposalIds() {
    if(!opt.history)return new Set();
    return new Set(proposalGap > 0 ? proposalHistory.slice(-proposalGap).map(song => song.id) : []);
  }

  function refreshHistory(gapChanged = false) {
    recentProposals = recentProposalIds();
    for (const ctx of mounted.values()) {
      if (ctx.view === 'browse') ctx.randomChoice?.syncHistory?.(gapChanged);
    }
  }

  function setGap(value) {
    const gap = gapValue(value);
    if (gap === null) throw new Error(`重複を避ける曲数は0〜${HISTORY_MAX}の整数を入力してください。`);
    if (proposalGap === gap) return;
    GM_setValue(GAP_KEY, gap);
    proposalGap = gap;
    refreshHistory(true);
  }

  function changeHistory(scope, update, keepInMemory = false) {
    const task = historyWrites.then(async () => {
      if (!scope || scope !== historyScope) return false;
      const saved = historyState(GM_getValue(HISTORY_KEY, null));
      const history = saved.roomId === scope.roomId ? saved.entries : proposalHistory;
      const next = update(history).slice(-HISTORY_MAX);
      if (keepInMemory) {
        proposalHistory = next;
        refreshHistory();
      }
      await GM_setValue(HISTORY_KEY, { roomId: scope.roomId, entries: next.map(({id})=>({id})) });
      if (scope !== historyScope) return false;
      if (!keepInMemory) {
        proposalHistory = next;
        refreshHistory();
      }
      return true;
    });
    historyWrites = task.catch(() => {});
    return task;
  }

  function recordProposal(scope, song) {
    return changeHistory(scope, history => [...history, { id: song.id, title: song.title }], true)
      .catch(error => console.warn('保存できませんでした。再度試行してください', error));
  }

  function tabPreferences() {
    if(!opt.tabs)return {};
    const stored = GM_getValue(TABS_KEY, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  }

  function rememberTab(kind, area, value) {
    if(!opt.tabs)return;
    const saved = tabPreferences();
    const key = `${kind}:${area}`;
    if (saved[key] !== value) GM_setValue(TABS_KEY, { ...saved, [key]: value });
  }

  function savedRandomVisibility() {
    return GM_getValue(RANDOM_VISIBLE_KEY, true) === true;
  }

  function randomSongCount(value) {
    const count = positiveNumber(value);
    return Number.isSafeInteger(count) && count >= 1 ? count : null;
  }

  function randomSettings() {
    const saved = GM_getValue(RANDOM_SETTINGS_KEY, null);
    const sources = saved?.sources;
    return { count: randomSongCount(saved?.count) ?? 1, auto: saved?.auto === true, nested: saved?.nested === true,
      sources: sources && typeof sources === 'object' && !Array.isArray(sources) ? sources : {} };
  }

  function rememberRandomSetting(key, value) {
    const saved = randomSettings();
    if (saved[key] !== value) GM_setValue(RANDOM_SETTINGS_KEY, { ...saved, [key]: value });
  }

  function rememberRandomSources(state) {
    const saved = randomSettings();
    GM_setValue(RANDOM_SETTINGS_KEY, { ...saved, sources: { ...saved.sources, [state.folder]: [...state.selected] } });
  }

  function changeBrowseFolder(ctx, id) {
    if (ctx.folder === id) return;
    ctx.folder = id;
    ctx.randomChoice = null;
    ctx.randomVisible = ctx.kind !== 'editor' && id === ROOT && savedRandomVisibility();
  }

  function openFolder(ctx, id) {
    stopSearch(ctx);
    stopRandomBatch(ctx);
    changeBrowseFolder(ctx, id);
    ctx.query = '';
    ctx.view = 'browse';
    say(ctx, '');
    redraw(ctx);
  }

  function breadcrumb(db, id, open) {
    const nav = el('nav', 'tt-pl-breadcrumb');
    nav.setAttribute('aria-label', 'フォルダの場所');
    const entries = [{ id: ROOT, name: 'root' }, ...trailOf(db, id)];
    for (const [index, folder] of entries.entries()) {
      if (index) {
        const separator = el('span', '', '›');
        separator.setAttribute('aria-hidden', 'true');
        nav.append(separator);
      }
      if (index === entries.length - 1) {
        const here = el('span', '', folder.name);
        here.setAttribute('aria-current', 'location');
        nav.append(here);
      } else nav.append(button(folder.name, () => open(folder.id)));
    }
    return nav;
  }

  function folderRow(folder, open, label) {
    const row = el('div', 'tt-pl-folder-row');
    const go = button('開く', () => open(folder.id));
    go.setAttribute('aria-label', `「${folder.name}」を開く`);
    if (!label) {
      const icon = el('span', '', '📁');
      icon.setAttribute('aria-hidden', 'true');
      label = el('span', 'tt-pl-folder-name');
      label.append(icon, el('span', '', folder.name));
    }
    row.append(label, go);
    return row;
  }

  async function createFolder(ctx) {
    const name = textValue(window.prompt('新しいフォルダ名'), 80);
    if (!name) return;
    const parent = ctx.folder;
    const id = `f-${crypto.randomUUID()}`;
    await change(db => {
      needFolder(db, parent);
      if (sameName(db, parent, name)) throw new Error('同名のフォルダが存在するため保存できません');
      db.folders.push({ id, parent, name });
    });
    openFolder(ctx, id);
    say(ctx, 'フォルダを作成しました');
  }

  async function renameFolder(ctx, folder) {
    const name = textValue(window.prompt('フォルダ名を変更', folder.name), 80);
    if (!name || name === folder.name) return;
    await change(db => {
      const current = db.folders.find(f => f.id === folder.id);
      if (!current) throw new Error('フォルダが見つかりませんでした。');
      if (sameName(db, current.parent, name, current.id)) throw new Error('同名のフォルダが存在するため保存できません');
      current.name = name;
    });
    say(ctx, 'フォルダ名を変更しました');
  }

  async function deleteFolder(ctx, folder) {
    if (readDb().folders.some(f => f.parent === folder.id)) {
      throw new Error('子フォルダを移動／削除してください');
    }
    if (!window.confirm(`「${folder.name}」を削除しますか? 譜面の保存は残ります。`)) return;
    await change(db => {
      if (db.folders.some(f => f.parent === folder.id)) throw new Error('子フォルダがあります');
      db.folders = db.folders.filter(f => f.id !== folder.id);
      for (const song of db.songs) song.folders = song.folders.filter(id => id !== folder.id);
    });
    openFolder(ctx, folder.parent);
    say(ctx, 'フォルダを削除しました');
  }

  function possibleParent(db, id, candidate) {
    const byId = new Map(db.folders.map(f => [f.id, f]));
    while (candidate !== ROOT) {
      if (candidate === id || !byId.has(candidate)) return false;
      candidate = byId.get(candidate).parent;
    }
    return true;
  }

  function renderMove(ctx, db, folder) {
    const here = possibleParent(db, folder.id, ctx.moveFolder) ? ctx.moveFolder : folder.parent;
    const open = id => { ctx.moveFolder = id; redraw(ctx); };
    const list = el('div', 'tt-pl-list');
    for (const child of children(db, here)) {
      if (possibleParent(db, folder.id, child.id)) list.append(folderRow(child, open));
    }
    const controls = el('div', 'tt-pl-toolbar');
    const move = button('ここへ移動', act(ctx, async () => {
      await change(current => {
        const next = current.folders.find(f => f.id === folder.id);
        if (!next || !possibleParent(current, next.id, here)) throw new Error('その場所には移動できません。');
        if (sameName(current, here, next.name, next.id)) throw new Error('同名のフォルダが存在するため保存できません');
        next.parent = here;
      });
      openFolder(ctx, folder.id);
      say(ctx, 'フォルダを移動しました');
    }));
    move.disabled = here === folder.parent;
    controls.append(move, button('キャンセル', () => openFolder(ctx, folder.id)));
    ctx.content.append(el('p', 'tt-pl-note', `「${folder.name}」の移動先`), breadcrumb(db, here, open), list, controls);
  }

  function checkbox(label, checked, onChange) {
    const node = el('label');
    const check = el('input');
    check.type = 'checkbox';
    check.checked = checked;
    check.addEventListener('change', () => onChange(check.checked));
    node.append(check, el('span', '', label));
    return node;
  }

  function membershipState(saved, here) {
    return { here, chosen: new Set(saved?.folders || (here ? [here] : [])), saving: false };
  }

  function renderPicker(ctx, area, db, state, song, kind, saved, close) {
    const paint = () => {
      const allowed = new Set(db.folders.map(f => f.id));
      for (const id of state.chosen) if (!allowed.has(id)) state.chosen.delete(id);
      const folder = db.folders.find(f => f.id === state.here);
      if (!folder) state.here = ROOT;
      const here = state.here;
      const open = id => {
        state.here = id;
        paint();
        const next = area.querySelector('.tt-pl-picker-back');
        (next.disabled ? area.querySelector('.tt-pl-folder-row button') || area.querySelector('.tt-pl-picker-save') : next)
          ?.focus({ preventScroll: true });
      };
      const nav = el('div', 'tt-pl-picker-nav');
      const path = el('span', 'tt-pl-picker-path', pathOf(db, here) || '一番上');
      path.setAttribute('aria-current', 'location');
      const back = button('戻す', () => { if (folder) open(folder.parent); }, 'tt-pl-btn tt-pl-picker-back');
      back.disabled = !folder;
      back.setAttribute('aria-label', 'フォルダを閉じる');
      nav.append(back, path);
      const choices = el('div', 'tt-pl-picker-children tt-pl-choices');
      const summary = el('p', 'tt-pl-note');
      const update = () => {
        summary.textContent = state.chosen.size ? `${state.chosen.size}個のフォルダを選択中` : '選択なしでも保存可能です';
      };
      const choose = (id, label) => checkbox(label, state.chosen.has(id), on => {
        if (on) state.chosen.add(id); else state.chosen.delete(id);
        update();
      });
      if (folder) choices.append(choose(folder.id, 'このフォルダに登録'));
      for (const child of children(db, here)) choices.append(folderRow(child, open, choose(child.id, child.name)));
      if (opt.folderEdit && !db.folders.length) choices.append(el('p', 'tt-pl-note', 'フォルダは「選択」タブの「新規フォルダ」から作成可能です'));
      const controls = el('div', 'tt-pl-toolbar');
      const save = button(saved ? '登録先を保存' : 'この譜面を保存', act(ctx, async () => {
        if (state.saving) return;
        state.saving = save.disabled = true;
        const picked = [...state.chosen];
        try {
          await change(current => {
            const target = kind === 'browse' ? current.songs.find(s => s.id === song.id) : storeSong(current, song);
            if (!target) throw new Error('この譜面は削除されています。');
            const existing = new Set(current.folders.map(f => f.id));
            target.folders = picked.filter(id => existing.has(id));
          });
          say(ctx, saved ? '登録先を保存しました。' : '拡張プレイリストに保存しました。');
        } finally {
          state.saving = save.disabled = false;
          if (kind === 'detail' && ctx.detailPicker === state && !ctx.panel.hidden) redraw(ctx);
        }
      }), 'tt-pl-btn tt-pl-picker-save');
      save.disabled = state.saving;
      controls.append(save, button('閉じる', close));
      update();
      area.replaceChildren(nav, choices, summary, controls);
    };
    paint();
  }

  async function openImport(ctx) {
    ctx.view = 'import';
    ctx.importState = { loading: true, movies: [], selected: new Set(), error: '' };
    const pending = ctx.importState;
    redraw(ctx);
    try {
      const response = await fetch('/api/play_later', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`標準リストを読み込めませんでした（HTTP ${response.status}）。`);
      const data = await response.json();
      pending.movies = moviesFrom(data);
    } catch (error) {
      pending.error = error.message || '標準リストを読み込めませんでした。';
    }
    pending.loading = false;
    if (ctx.view !== 'import' || ctx.importState !== pending || !ctx.panel.isConnected) return;
    redraw(ctx);
    say(ctx, pending.error);
  }

  function renderImport(ctx, db) {
    const state = ctx.importState;
    const dest = ctx.folder;
    ctx.content.append(el('p', 'tt-pl-note', `残したい譜面を選択してください。保存先：${dest ? pathOf(db, dest) : '未分類'}`));
    if (state.loading) {
      ctx.content.append(el('p', 'tt-pl-note', '標準機能「あとでプレイ」を読み込み中…'));
      return;
    }
    if (state.error) {
      ctx.content.append(el('p', 'tt-pl-note', state.error), button('再読み込み', act(ctx, () => openImport(ctx))));
      return;
    }
    const saved = new Map(db.songs.map(s => [s.id, s]));
    const choices = el('div', 'tt-pl-list tt-pl-choices');
    const tools = el('div', 'tt-pl-toolbar');
    const save = button('選択した譜面を保存', act(ctx, async () => {
      const selected = state.movies.filter(s => state.selected.has(s.id));
      if (!selected.length) return;
      await change(current => {
        for (const song of selected) storeSong(current, song, dest);
      });
      openFolder(ctx, ctx.folder);
      say(ctx, `${selected.length}件を保存`);
    }));
    const available = state.movies.filter(s => !saved.has(s.id) || (dest && !saved.get(s.id).folders.includes(dest)));
    const update = () => {
      save.disabled = !state.selected.size;
      save.textContent = `選択した${state.selected.size}件を保存`;
    };
    for (const s of state.movies) {
      const existing = saved.get(s.id);
      const already = !!existing && (!dest || existing.folders.includes(dest));
      if (already) state.selected.delete(s.id);
      const row = checkbox(`${s.title}（#${s.id}）${already ? '・保存済み' : ''}`, already || state.selected.has(s.id), on => {
        if (on) state.selected.add(s.id); else state.selected.delete(s.id);
        update();
      });
      row.querySelector('input').disabled = already;
      choices.append(row);
    }
    if (!state.movies.length) choices.append(el('p', 'tt-pl-note', '現在、標準リストに譜面がありません。'));
    tools.append(button('未登録を全選択', () => { state.selected = new Set(available.map(s => s.id)); redraw(ctx); }),
      button('選択を解除', () => { state.selected.clear(); redraw(ctx); }), save);
    ctx.content.append(tools, choices);
    update();
  }

  async function addById(ctx) {
    const value = window.prompt('譜面ID(値のみ)またはTypingTubeの譜面URLを入力してください');
    if (value === null) return;
    const id = movieId(value) || linkedMovieId(value);
    if (!id) throw new Error('譜面IDまたはURLを確認してください。');
    const dest = ctx.folder;
    await change(db => { storeSong(db, movie({ id }), dest); });
    say(ctx, '譜面を保存しました。');
  }

  function exportBackup() {
    const json = JSON.stringify(compact(readDb()), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = el('a');
    link.href = url;
    link.download = `typingtube-playlist-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function restoreBackup(ctx, file) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) throw new Error('20 MB以下のバックアップを選んでください。');
    const restored = validate(JSON.parse(await file.text()));
    if (!window.confirm(`拡張プレイリストをバックアップで上書きしますか？ 譜面${restored.songs.length}件・フォルダ${restored.folders.length}個`)) return;
    await change(() => restored);
    openFolder(ctx, ROOT);
    say(ctx, 'バックアップが上書きされました');
  }

  function normalize(value) {
    return value.normalize('NFKC').toLocaleLowerCase('ja-JP');
  }

  function linkedMovieId(value) {
    try {
      const url = new URL(value.trim(), location.origin);
      if (!['typing-tube.net', 'www.typing-tube.net'].includes(url.hostname) || !/^https?:$/.test(url.protocol)) return '';
      return movieId(url.pathname.match(/^\/(?:movie\/show|play\/typing)\/(\d+)\/?$/)?.[1]);
    } catch { return ''; }
  }

  function roomIdFor(node) {
    const route = movieId(location.pathname.match(/^\/battle\/(\d+)\/?$/)?.[1]);
    const controller = node?.closest(ROOM_CONTROLLER);
    return route || movieId(controller?.getAttribute('data-bt-room-room-id-value')||controller?.getAttribute('data-battle-room-room-id-value')||controller?.getAttribute('data-battle-navigation-room'));
  }

  function roomOrder() {
    const ids = ROOM_SECTIONS.map(([id]) => id);
    const saved = GM_getValue(ROOM_ORDER_KEY, []);
    return [...new Set([...(Array.isArray(saved) ? saved.filter(id => ids.includes(id)) : []), ...ids])];
  }

  function roomCards(root, layout, visible = false) {
    const nodes=Array.from(root.children);
    if(root.hasAttribute('data-tt-order'))nodes.sort((a,b)=>Number(a.style.order)-Number(b.style.order));
    return nodes.flatMap(node => {
      const card = layout.cards.get(node);
      if (!card || visible && (node.hidden || node.classList.contains('is-hidden') || !node.getClientRects().length)) return [];
      return [card];
    });
  }

  function syncRoomArrows(root, layout) {
    const shown = roomCards(root, layout, true);
    for (const card of layout.cards.values()) {
      const index = shown.indexOf(card);
      card.up.disabled = index <= 0;
      card.down.disabled = index < 0 || index >= shown.length - 1;
    }
  }

  function arrangeRoom(root, layout, order) {
    const current = roomCards(root, layout);
    const desired = current.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    if(!root.matches('.room-content')){
      root.setAttribute('data-tt-order','');
      for(const [i,card] of desired.entries()){
        const position=String(i+1);
        if(card.node.style.order!==position)card.node.style.order=position;
      }
      syncRoomArrows(root,layout);
      return;
    }
    const move = (node, reference) => {
      if (typeof root.moveBefore === 'function') root.moveBefore(node, reference);
      else if (reference) reference.before(node);
      else root.append(node);
    };
    for (let i = 0; i < desired.length; i++) {
      const j = current.indexOf(desired[i]);
      if (i === j) continue;
      const first = current[i].node;
      const second = current[j].node;
      const adjacent = first.nextElementSibling === second;
      const after = second.nextElementSibling;
      move(second, first);
      if (!adjacent) move(first, after);
      [current[i], current[j]] = [current[j], current[i]];
    }
    syncRoomArrows(root, layout);
  }

  function moveRoomCard(root, layout, card, direction) {
    const shown = roomCards(root, layout, true);
    const index = shown.indexOf(card);
    const neighbor = shown[index + direction];
    if (index < 0 || !neighbor) return;
    const order = roomOrder();
    const from = order.indexOf(card.id), to = order.indexOf(neighbor.id);
    [order[from], order[to]] = [order[to], order[from]];
    GM_setValue(ROOM_ORDER_KEY, order);
    arrangeRoom(root, layout, order);
    const [same, other] = direction < 0 ? [card.up, card.down] : [card.down, card.up];
    (same.disabled ? other : same).focus();
  }

  function moveRoomInvite(root){
    if(!opt.roomInvite)return null;
    const header=root.previousElementSibling;
    if(!header?.matches('header'))return null;
    const settings=header.querySelector('button[data-action*="tp-set#open"],button[data-action*="typing--settings#open"]');
    const footer=root.querySelector(':scope > footer');
    const invite=footer?.querySelector(INVITE_BUTTON);
    if(!invite || !settings || settings.parentElement!==header)return null;
    // ゲーム開始・状態リセット・ホスト交代の装飾は後ろから数えた button の順に依存する。
    // 空の目印だけを残し、元のボタンとサイトのコピー処理をそのまま移動する。
    const slot=document.createElement('button');
    slot.type='button';slot.hidden=true;slot.disabled=true;
    slot.setAttribute('data-tt-invite-slot','');
    slot.setAttribute('data-turbo-temporary','');
    invite.before(slot);
    invite.setAttribute('data-tt-invite','');
    settings.before(invite);
    return {invite,slot,header,settings,close(){
      invite.removeAttribute('data-tt-invite');
      if(invite.parentElement===header){
        if(slot.parentElement===footer)slot.replaceWith(invite);
        else if(!footer.querySelector(INVITE_BUTTON))footer.append(invite);
        else invite.remove();
      }
      slot.remove();
    }};
  }

  function roomChatSize(log){
    const section=log.closest('section,.room-chat-section');
    const title=section?.querySelector(':scope > h2,:scope > .room-section-title');
    const oldHeight=log.style.height,oldWidth=log.style.width;
    const clamp=v=>Math.max(roomHeightMin,Math.min(roomHeightMax,Math.round(v)));
    const initial=GM_getValue(roomHeightKey,opt.roomChatHeight);
    let height=Number.isFinite(initial)?clamp(initial):roomHeightDefault;
    let saved=height,timer=0;
    const controls=el('span','tt-room-height-controls');
    controls.setAttribute('data-turbo-temporary','');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','チャット欄の高さ');
    function addButton(text,label,action){
      const b=document.createElement('button');
      b.type='button';b.title=label;b.textContent=text;
      b.setAttribute('aria-label',label);
      b.addEventListener('click',action);
      controls.append(b);
      return b;
    }
    const smaller=addButton('−','チャット欄を20px縮める',()=>setHeight(height-20));
    const reset=addButton('','初期値の200pxに戻す',()=>setHeight(roomHeightDefault));
    const larger=addButton('＋','チャット欄を20px広げる',()=>setHeight(height+20));
    title?.append(controls);
    function paint(){
      reset.textContent=height+'px';
      smaller.disabled=height<=roomHeightMin;
      larger.disabled=height>=roomHeightMax;
      log.style.setProperty('--tt-room-log-height',height+'px');
    }
    function flush(){
      clearTimeout(timer);timer=0;
      if(saved===height)return;
      try{GM_setValue(roomHeightKey,height);saved=height;}
      catch(err){console.warn('チャット欄の高さを保存できませんでした。',err);}
    }
    function setHeight(value){
      const atEnd=log.scrollHeight-log.clientHeight-log.scrollTop<4;
      log.style.removeProperty('height');
      height=clamp(value);paint();flush();
      if(atEnd)log.scrollTop=log.scrollHeight;
    }
    log.setAttribute('data-tt-fixed-log','');
    log.style.removeProperty('height');paint();
    // CSS の縦リサイズでブラウザーが付けた高さだけを記録する。
    // ログ追加やタブの開閉、画面の拡大率の変化は保存値に影響させない。
    function readResize(){
      const value=log.style.height;
      if(!value.endsWith('px'))return;
      const next=clamp(parseFloat(value));
      if(!Number.isFinite(next)||next===height)return;
      height=next;paint();
      clearTimeout(timer);timer=setTimeout(flush,180);
    }
    const observer=new MutationObserver(readResize);
    observer.observe(log,{attributes:true,attributeFilter:['style']});
    window.addEventListener('pagehide',flush);
    return {log,title,controls,close(){
      observer.disconnect();readResize();flush();
      window.removeEventListener('pagehide',flush);
      controls.remove();log.removeAttribute('data-tt-fixed-log');
      log.style.removeProperty('--tt-room-log-height');
      log.style.height=oldHeight;log.style.width=oldWidth;
    }};
  }

  function syncRoomTools(root,layout){
    const moved=layout.moved;
    if(moved && (moved.slot.parentElement?.parentElement!==root || moved.invite.parentElement!==moved.header ||
      moved.header!==root.previousElementSibling || moved.settings.parentElement!==moved.header)){
      moved.close();layout.moved=null;
    }
    if(!layout.moved && opt.roomInvite)layout.moved=moveRoomInvite(root);
    const log=opt.fixedRoomChat?root.querySelector(ROOM_LOG):null;
    const current=layout.height;
    if(current && (log!==current.log || (current.title && !root.contains(current.controls)) ||
      (!current.title && log?.closest('section,.room-chat-section')?.querySelector(':scope > h2,:scope > .room-section-title')))){
      current.close();layout.height=null;
    }
    if(log && !layout.height)layout.height=roomChatSize(log);
  }

  function mountRoomLayout(root) {
    if (!roomIdFor(root)) return;
    let layout = roomLayouts.get(root);
    if (!layout) {
      layout = { cards: new Map(), observer: new MutationObserver(() => syncRoomArrows(root, layout)) };
      roomLayouts.set(root, layout);
    }
    syncRoomTools(root,layout);
    if(!opt.order)return;
    let changed = false;
    for (const [node, card] of layout.cards) {
      if (node.parentElement === root && card.controls.parentElement === node) continue;
      card.controls.remove();
      node.removeAttribute('data-tt-room-panel');
      layout.cards.delete(node);
      changed = true;
    }
    const used = new Set([...layout.cards.values()].map(card => card.id));
    for (const node of Array.from(root.children)) {
      if (layout.cards.has(node) || !node.matches('section,.room-section,footer')) continue;
      if (node.matches('footer') && !node.querySelector(START_BUTTON)) continue;
      const section = ROOM_SECTIONS.find(([id, , selector]) => !used.has(id) && (node.matches(selector) || node.querySelector(selector)));
      if (!section) continue;
      const [id, title] = section;
      used.add(id);
      const card = { id, node, controls: el('span', 'tt-room-order-controls') };
      card.controls.setAttribute('role', 'group');
      card.controls.setAttribute('data-turbo-temporary','');
      card.controls.setAttribute('aria-label', `${title}の並べ替え`);
      const arrow = (icon, direction, label) => {
        const btn = button(icon, () => moveRoomCard(root, layout, card, direction), 'tt-room-move');
        btn.setAttribute('aria-label', `「${title}」を${label}へ移動`);
        btn.title = `「${title}」を${label}へ移動`;
        return btn;
      };
      card.up = arrow('↑', -1, '上');
      card.down = arrow('↓', 1, '下');
      card.controls.append(card.up, card.down);
      node.querySelector(':scope > .tt-room-order-controls')?.remove();
      node.setAttribute('data-tt-room-panel', id);
      if(root.matches('.room-content') || node.matches('footer'))node.prepend(card.controls);
      else node.append(card.controls);
      layout.cards.set(node, card);
      changed = true;
    }
    if (changed) {
      layout.observer.disconnect();
      for(const node of layout.cards.keys())layout.observer.observe(node,{
        attributes:true,subtree:node.matches('footer'),attributeFilter:['class','hidden','style']
      });
    }
    if(layout.cards.size)arrangeRoom(root, layout, roomOrder());
  }

  function removeRoomLayout(root, layout) {
    layout.moved?.close();
    layout.height?.close();
    layout.observer.disconnect();
    for (const card of layout.cards.values()) {
      card.controls.remove();
      card.node.removeAttribute('data-tt-room-panel');
    }
    if(root.hasAttribute('data-tt-order')){
      for(const card of layout.cards.values())card.node.style.removeProperty('order');
      root.removeAttribute('data-tt-order');
    }
    roomLayouts.delete(root);
  }

  function requireRoom(ctx) {
    if (!ctx.roomId || !ctx.panel.isConnected || roomIdFor(ctx.host) !== ctx.roomId) {
      throw new Error('対戦ルームを開き直してから使用してください');
    }
    return `/api/battle_rooms/${ctx.roomId}`;
  }

  async function lookupSongPage(id, signal) {
    const path = `/movie/show/${id}`;
    const response = await fetch(path, { credentials: 'same-origin', headers: { Accept: 'text/html' }, signal });
    if (!response.ok) return [];
    if (response.url) {
      const final = new URL(response.url);
      if (final.origin !== location.origin || final.pathname.replace(/\/$/, '') !== path) return [];
    }
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (!page.querySelector(DETAIL_CTA) && !page.querySelector(`[data-play-later-movie-id-param="${id}"],[data-pl-list-movie-id-param="${id}"],[data-mv-page-movie-id-value="${id}"]`)) return [];
    return [detailSong(id, page)];
  }

  async function searchSongs(ctx, query, signal) {
    const endpoint = ctx.roomId ? requireRoom(ctx) : '/api/live_events';
    const response = await fetch(`${endpoint}/search_songs?q=${encodeURIComponent(query)}`, {
      credentials: 'same-origin', headers: { Accept: 'application/json' }, signal
    });
    if (!response.ok) throw new Error(`曲を検索できませんでした（HTTP ${response.status}）。`);
    const found = moviesFrom(await response.json());
    const id = movieId(query);
    if (!id) return found;
    const exact = found.filter(song => song.id === id);
    return exact.length || ctx.roomId ? exact : lookupSongPage(id, signal);
  }

  function paintProposalButton(ctx, target, id) {
    const pending = ctx.proposals.has(id);
    const proposed = ctx.proposedInWindow.has(id);
    const waiting = ctx.randomBatch && !ctx.randomBatch.cancelled && ctx.randomBatch.waiting.has(id);
    target.disabled = pending || proposed || !!ctx.randomBatch;
    target.classList.toggle('proposed', proposed && !pending);
    target.textContent = pending ? '提案中…' : proposed ? '提案済み' : waiting ? '提案待ち' : '提案';
    target.title = proposed ? '曲検索ウィンドウを開き直すと再提案できます' : '';
  }

  function syncProposalButtons(ctx, id) {
    const selector = id ? `[data-tt-pl-propose="${id}"]` : '[data-tt-pl-propose]';
    for (const panel of [ctx.panel,ctx.played?.panel]) {
      if (panel) for (const target of panel.querySelectorAll(selector)) paintProposalButton(ctx, target, target.getAttribute('data-tt-pl-propose'));
    }
  }

  async function proposeSong(ctx, song, batch) {
    if(!opt.propose)return false;
    const proposed = batch?.proposed ?? ctx.proposedInWindow;
    if ((ctx.randomBatch && ctx.randomBatch !== batch) || ctx.proposals.has(song.id) ||
        (batch ? recentProposals.has(song.id) : proposed.has(song.id))) return false;
    const endpoint = requireRoom(ctx);
    const scope = historyScope;
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content;
    if (!csrf) throw new Error('ログインした状態でページを読み直してください。');
    const body = { movie_id: song.id };
    const modal = ctx.host.closest(MODAL);
    const room = ctx.host.closest(ROOM_CONTROLLER);
    const zone = (modal || ctx.host).querySelector(TARGET('proposalZoneLayout')) || room?.querySelector(TARGET('proposalZoneLayout'));
    if (zone?.value) body.zone_layout = zone.value;
    ctx.proposals.set(song.id, 'pending');
    syncProposalButtons(ctx, song.id);
    if (!batch) say(ctx, '');
    try {
      const response = await fetch(`${endpoint}/propose_song`, {
        method: 'POST', credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(body)
      });
      if (response.redirected) throw new Error('ログインした状態でページを読み直してください。');
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        const message = textValue(error?.error, 500) || textValue(error?.message, 500) ||
          (Array.isArray(error?.errors) ? error.errors.filter(e => typeof e === 'string').join('・').slice(0, 500) : '');
        throw new Error(message || `提案できませんでした（HTTP ${response.status}）。`);
      }
      proposed.add(song.id);
      if (scope?.roomId === ctx.roomId && roomIdFor(ctx.host) === ctx.roomId) await recordProposal(scope, song);
      if (!batch && ctx.proposedInWindow === proposed) say(ctx, `「${song.title}」を提案しました。`);
      return true;
    } finally {
      ctx.proposals.delete(song.id);
      syncProposalButtons(ctx, song.id);
    }
  }

  function proposalButton(ctx, song) {
    const node = button('', act(ctx, () => proposeSong(ctx, song)), 'room-search-propose-btn');
    node.setAttribute('data-tt-pl-propose', song.id);
    node.dataset.movieId = song.id;
    paintProposalButton(ctx, node, song.id);
    return node;
  }

  function songCard(song, preview = false) {
    const row = el('div', 'room-search-result-row');
    const fallbackThumb = song.video_id ? `https://i.ytimg.com/vi/${song.video_id}/mqdefault.jpg` : '';
    if (opt.thumb && (song.thumbnail_url || fallbackThumb)) {
      const thumb = el('div', 'room-search-result-thumb');
      const img = el('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => {
        if (fallbackThumb && img.src !== fallbackThumb) img.src = fallbackThumb;
        else if (preview) thumb.replaceChildren(emptyThumbnail());
        else thumb.remove();
      });
      img.src = song.thumbnail_url || fallbackThumb;
      thumb.append(img);
      row.append(thumb);
    } else if (preview && opt.thumb) row.append(emptyThumbnail());
    function emptyThumbnail() {
      const icon = el('span', 'tt-pl-thumb-empty', '♪');
      icon.setAttribute('aria-hidden', 'true');
      return icon;
    }
    const info = el('div', 'room-search-result-info');
    const title = el(preview ? 'a' : 'div', 'room-search-result-title', song.title);
    if (preview) {
      title.href = `/movie/show/${song.id}`;
      title.target = '_blank';
      title.rel = 'noopener noreferrer';
    }
    info.append(title);
    const meta = el('div', 'room-search-result-meta');
    if (song.channel_name) meta.append(el('span', '', song.channel_name));
    if (song.level !== null) meta.append(el('span', '', `Lv.${song.level}`));
    else if (preview) meta.append(el('span', '', '難易度不明'));
    if (song.sec !== null) {
      const seconds = Math.floor(song.sec);
      meta.append(el('span', '', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`));
    }
    if (song.line_count !== null) meta.append(el('span', '', `${song.line_count}行`));
    if (song.total_type_roma !== null) meta.append(el('span', '', `${song.total_type_roma}打鍵`));
    if (song.type_per_min !== null) meta.append(el('span', '', `${Math.round(song.type_per_min)}打/分`));
    if (song.play_count !== null) meta.append(el('span', '', `${song.play_count.toLocaleString('ja-JP')}回プレイ`));
    meta.append(el('span', '', `#${song.id}`));
    if(opt.meta)info.append(meta);
    const actions = el('div', 'tt-pl-toolbar tt-pl-song-actions');
    const view = el('select', 'tt-pl-btn tt-pl-select tt-pl-view-select');
    view.setAttribute('aria-label', `「${song.title}」の閲覧先`);
    const options = [['', '閲覧'], [`/movie/show/${song.id}`, '曲ページ'], [`/my/works/${song.id}/edit`, '譜面ページ']];
    for (const [value, label] of options) {
      const option = el('option', '', label);
      option.value = value;
      option.disabled = !value;
      view.append(option);
    }
    view.value = '';
    view.addEventListener('change', () => {
      const path = view.value;
      view.value = '';
      if (path && options.some(([value]) => value === path)) window.open(`https://typing-tube.net${path}`, '_blank', 'noopener');
    });
    if(opt.view)actions.append(view);
    row.append(info, actions);
    return { row, info, actions };
  }

  function closePicker(ctx, focus = false) {
    if (!activePicker || (ctx && activePicker.ctx !== ctx)) return;
    const { trigger, popup } = activePicker;
    activePicker = null;
    popup.hidden = true;
    popup.remove();
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-controls');
    if (focus && trigger.isConnected) trigger.focus({ preventScroll: true });
  }

  function positionPicker() {
    if (!activePicker) return;
    const { ctx, trigger, popup } = activePicker;
    if (ctx.panel.hidden || !trigger.isConnected || !trigger.getClientRects().length) { closePicker(ctx); return; }
    const rect = trigger.getBoundingClientRect();
    const list = trigger.closest('.tt-pl-list')?.getBoundingClientRect();
    const w = document.documentElement.clientWidth || window.innerWidth;
    const h = document.documentElement.clientHeight || window.innerHeight;
    if (rect.bottom <= 0 || rect.top >= h || rect.right <= 0 || rect.left >= w ||
        (list && (rect.bottom <= list.top || rect.top >= list.bottom))) { closePicker(ctx); return; }
    const spaceAbove = rect.top - 14;
    const spaceBelow = h - rect.bottom - 14;
    const above = spaceAbove >= 150 || spaceAbove >= spaceBelow;
    const width = Math.max(0, Math.min(320, w - 16));
    popup.toggleAttribute('data-tt-pl-above', above);
    popup.style.width = `${width}px`;
    popup.style.left = `${Math.max(8, Math.min(rect.right - width, w - width - 8))}px`;
    popup.style.top = `${above ? rect.top - 6 : rect.bottom + 6}px`;
    popup.style.maxHeight = `${Math.max(0, Math.min(300, above ? spaceAbove : spaceBelow))}px`;
  }

  function queuePickerPosition() {
    if (!activePicker || positioningPicker) return;
    positioningPicker = true;
    requestAnimationFrame(() => { positioningPicker = false; positionPicker(); });
  }

  function attachSongPicker(ctx, actions, song, db, kind, saved) {
    if(!opt.picker)return;
    const popupId = `${ctx.uid}-picker-${song.id}`;
    const trigger = iconButton(`「${song.title}」の登録先`, el('span', '', '📁'), () => {
      if (activePicker?.trigger === trigger) { closePicker(ctx); return; }
      closePicker();
      const popup = el('div', 'tt-pl-panel tt-pl-flyout');
      popup.id = popupId;
      popup.setAttribute('role', 'dialog');
      popup.setAttribute('aria-label', `「${song.title}」の登録先`);
      popup.tabIndex = -1;
      popup.addEventListener('keydown', escape);
      activePicker = { ctx, trigger, popup };
      renderPicker(ctx, popup, db, membershipState(saved, ctx.folder), song, kind, saved, () => closePicker(ctx, true));
      trigger.setAttribute('aria-expanded', 'true');
      trigger.setAttribute('aria-controls', popupId);
      if (typeof popup.showPopover === 'function') {
        popup.setAttribute('popover', 'manual');
        ctx.panel.append(popup);
        try { popup.showPopover(); } catch {
          popup.removeAttribute('popover');
          (ctx.kind==='editor'?ctx.host:document.body).append(popup);
        }
      } else (ctx.kind==='editor'?ctx.host:document.body).append(popup);
      positionPicker();
      if (activePicker?.popup === popup) popup.focus({ preventScroll: true });
    });
    const arrow = el('span', '', '▾');
    arrow.setAttribute('aria-hidden', 'true');
    trigger.append(arrow);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    const escape = event => {
      if (event.key !== 'Escape' || activePicker?.trigger !== trigger) return;
      event.preventDefault();
      event.stopPropagation();
      closePicker(ctx, true);
    };
    trigger.addEventListener('keydown', escape);
    actions.append(trigger);
  }

  function songRow(ctx, song, db) {
    const { row, actions } = songCard(song);
    hydrateRow(ctx,song,row);
    if (opt.propose && ctx.roomId) actions.prepend(proposalButton(ctx, song));
    attachSongPicker(ctx, actions, song, db, 'browse', song);
    if(opt.removeSong)actions.append(iconButton(`「${song.title}」を拡張プレイリストから削除`, el('i', 'bi bi-trash'), act(ctx, async () => {
      if (!window.confirm(`「${song.title}」を拡張プレイリストとすべての登録先から削除しますか？`)) return;
      await change(current => { current.songs = current.songs.filter(s => s.id !== song.id); });
      say(ctx, '削除されました。');
    }), 'tt-pl-trash'));
    return row;
  }

  function searchOpen(ctx) {
    return ctx.view === 'search' && ctx.panel.isConnected && !ctx.panel.hidden &&
      !ctx.host.hidden && !ctx.host.classList.contains('is-hidden');
  }

  function clearSearchTimer(ctx) {
    if (!ctx.searchUI || ctx.searchUI.timer === null) return;
    clearTimeout(ctx.searchUI.timer);
    ctx.searchUI.timer = null;
  }

  function stopSearch(ctx) {
    clearSearchTimer(ctx);
    if (ctx.searchUI?.composing) {
      ctx.searchUI.composing = false;
      ctx.searchUI.input.value = ctx.searchText;
    }
    if (!ctx.remote?.loading) return;
    const prev = ctx.remote;
    ctx.remote = null;
    prev.request.abort();
  }

  function scheduleSearch(ctx) {
    const ui = ctx.searchUI;
    if (!searchOpen(ctx) || !ui || ui.composing) return;
    clearSearchTimer(ctx);
    const value = ctx.searchText.trim();
    if (ctx.remote?.label === value) return;
    ctx.remote?.request.abort();
    ctx.remote = null;
    say(ctx, '');
    if (opt.autoSearch && value) ui.timer = setTimeout(act(ctx, () => runSearch(ctx)), SEARCH_DELAY);
    redraw(ctx);
  }

  function resumeSearch(ctx) {
    if (ctx.searchUI?.timer === null && !ctx.remote && ctx.searchText.trim()) scheduleSearch(ctx);
  }

  async function runSearch(ctx, manual = false) {
    const ui = ctx.searchUI;
    clearSearchTimer(ctx);
    if (!searchOpen(ctx) || !ui || ui.composing) return;
    ctx.searchText = ui.input.value;
    const value = ctx.searchText.trim();
    if (!value) {
      ctx.remote?.request.abort();
      ctx.remote = null;
      redraw(ctx);
      if (manual) say(ctx, '曲名・曲URL・譜面IDのいずれかを入力');
      return;
    }
    if (ctx.remote?.label === value && (ctx.remote.loading || !manual)) return;
    const query = linkedMovieId(value) || movieId(value.normalize('NFKC')) || value;
    ctx.remote?.request.abort();
    const state = { label: value, movies: [], request: new AbortController(), loading: true };
    ctx.remote = state;
    say(ctx, '');
    redraw(ctx);
    try {
      state.movies = await searchSongs(ctx, query, state.request.signal);
    } catch (error) {
      if (error?.name === 'AbortError') return;
      state.error = error?.message || '曲を検索できませんでした。';
    } finally {
      state.loading = false;
    }
    if (ctx.remote !== state || !searchOpen(ctx)) return;
    redraw(ctx);
  }

  function makeSearchUI(ctx) {
    const bar = el('div', 'tt-pl-toolbar');
    bar.setAttribute('role', 'search');
    const input = el('input', 'form-input');
    input.type = 'search';
    input.placeholder = '曲名・URL・譜面IDで検索';
    input.setAttribute('aria-label', '曲名・URL・譜面IDの検索');
    input.value = ctx.searchText;
    const ui = { bar, input, destination: el('p', 'tt-pl-note'), status: el('p', 'tt-pl-note'), list: el('div', 'tt-pl-list'), timer: null, composing: false };
    ui.status.setAttribute('role', 'status');
    const changed = () => {
      ctx.searchText = input.value;
      scheduleSearch(ctx);
    };
    input.addEventListener('compositionstart', () => {
      ui.composing = true;
      clearSearchTimer(ctx);
    });
    input.addEventListener('compositionend', () => { ui.composing = false; changed(); });
    input.addEventListener('input', event => { if (!ui.composing && !event.isComposing) changed(); });
    const submit = () => runSearch(ctx, true);
    input.addEventListener('keydown', act(ctx, event => {
      if (ui.composing || event.isComposing || event.keyCode === 229 || event.key !== 'Enter') return;
      event.preventDefault();
      return submit();
    }));
    bar.append(input, button('曲を検索', act(ctx, submit)));
    return ui;
  }

  function renderSearch(ctx, db) {
    const ui = ctx.searchUI ||= makeSearchUI(ctx);
    if (ui.bar.parentElement !== ctx.content) ctx.content.replaceChildren(ui.bar, ui.destination, ui.status, ui.list);
    const dest = ctx.folder;
    ui.destination.textContent = `登録先：${dest ? pathOf(db, dest) : '未分類'}。📁から別の場所も選べます。`;
    if(!opt.picker)ui.destination.textContent=ui.destination.textContent.split('。')[0];
    const { label, movies, error, loading } = ctx.remote || {};
    ui.status.textContent = ui.timer !== null ? 'ワード入力後、検索します…' : !movies ?
      (opt.autoSearch?'曲名や譜面IDを入力の入力後、自動で検索します。':'曲名・IDを入力し、Enter または「曲を検索」を押してください。') : loading ? '検索中…' : error || `「${label}」の検索結果：${movies.length}件`;
    ui.list.replaceChildren();
    ui.list.hidden = !movies?.length || loading || !!error;
    if (ui.list.hidden) return;
    const savedSongs = new Map(db.songs.map(song => [song.id, song]));
    for (const song of movies) {
      const { row, actions } = songCard(song);
      const saved = savedSongs.get(song.id);
      if (opt.propose && ctx.roomId) actions.prepend(proposalButton(ctx, song));
      const registered = !!saved && (!dest || saved.folders.includes(dest));
      const register = button(registered ? '登録済み' : '登録', registered ? null : act(ctx, async () => {
        await change(current => { storeSong(current, song, dest); });
        say(ctx, `「${song.title}」を登録しました。`);
      }), 'tt-pl-btn tt-pl-register');
      register.disabled = registered;
      actions.append(register);
      attachSongPicker(ctx, actions, song, db, 'search', saved);
      ui.list.append(row);
    }
  }

  function randomCandidates(db, state) {
    const wanted = new Set([...state.selected].filter(id => id !== state.folder));
    if (state.nested && wanted.size) {
      const tree = new Map();
      for (const folder of db.folders) {
        if (!tree.has(folder.parent)) tree.set(folder.parent, []);
        tree.get(folder.parent).push(folder.id);
      }
      for (const id of wanted) for (const child of tree.get(id) || []) wanted.add(child);
    }
    if (state.selected.has(state.folder)) wanted.add(state.folder);
    return db.songs.filter(song => song.folders.length ? song.folders.some(id => wanted.has(id)) : wanted.has(ROOT));
  }

  function sampleSongs(pool, count) {
    const chosen = pool.slice();
    const size = Math.min(count, chosen.length);
    for (let i = 0; i < size; i++) {
      const j = i + Math.floor(Math.random() * (chosen.length - i));
      [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    }
    return chosen.slice(0, size);
  }

  function batchStatus(ctx, batch, message) {
    batch.choice.resultText = message;
    if (ctx.view !== 'browse' || ctx.randomChoice !== batch.choice || !ctx.panel.isConnected) return;
    if (ctx.randomVisible) batch.choice.syncResult?.();
    else say(ctx, message);
  }

  function stopRandomBatch(ctx, announce = false) {
    const batch = ctx.randomBatch;
    if (!batch || batch.cancelled) return;
    batch.cancelled = true;
    syncProposalButtons(ctx);
    ctx.randomChoice?.syncControls?.();
    if (announce) batchStatus(ctx, batch, '自動提案を停止');
  }

  async function runRandomBatch(ctx, batch) {
    const total = batch.songs.length;
    let sent = 0;
    let skipped = 0;
    let failure = '';
    try {
      for (const song of batch.songs) {
        if (batch.cancelled || !ctx.panel.isConnected || !ctx.host.isConnected || ctx.view !== 'browse' || ctx.randomChoice !== batch.choice ||
            roomIdFor(ctx.host) !== ctx.roomId) {
          batch.cancelled = true;
          break;
        }
        batch.waiting.delete(song.id);
        if (ctx.proposals.has(song.id) || recentProposals.has(song.id)) { skipped++; continue; }
        batchStatus(ctx, batch, `${sent}/${total}曲提案完了（送信中…）`);
        try {
          if (await proposeSong(ctx, song, batch)) sent++;
          else skipped++;
        } catch (error) {
          failure = `「${song.title}」からの提案を停止しました：${error?.message || '送信できませんでした。'}`;
          break;
        }
      }
    } finally {
      ctx.randomBatch = null;
      syncProposalButtons(ctx);
      ctx.randomChoice?.syncControls?.();
      const left = total - sent - skipped;
      const summary = `${sent}/${total}曲提案完了 ${skipped ? `履歴から${skipped}曲がスキップされました` : ''}`;
      const reason = failure || (left ? '残りの自動選曲提案を停止しました。' : '');
      batchStatus(ctx, batch, `${summary}${reason}`);
    }
  }

  function renderRandom(ctx, db, folders) {
    const state = ctx.randomChoice ||= { folder: ctx.folder, drawn: [], resultText: '' };
    const saved = randomSettings();
    const available = new Set([ctx.folder, ...folders.map(folder => folder.id)]);
    const selected = saved.sources[ctx.folder];
    state.selected = new Set(Array.isArray(selected) ? selected.filter(id => available.has(id)) : [ctx.folder]);
    state.nested = saved.nested;
    state.auto = saved.auto;
    const panel = el('section', 'tt-pl-random-panel');
    panel.setAttribute('aria-label', 'ランダム選曲');
    const options = el('div', 'tt-pl-random-options');
    const sources = el('div', 'tt-pl-random-sources');
    const sourceList = el('div', 'tt-pl-source-list');
    const caption = el('strong','tt-pl-source-caption','選曲範囲');
    caption.id = ctx.uid+'-sources';
    sourceList.setAttribute('role','region');
    sourceList.setAttribute('aria-labelledby',caption.id);
    sources.append(caption,sourceList);
    const checks = [];
    function choice(label, checked, update) {
      const node = checkbox(label, checked, act(ctx, on => { if (!ctx.randomBatch) update(on); }));
      node.className = 'tt-pl-random-check';
      const input = node.querySelector('input');
      checks.push(input);
      input.disabled = !!ctx.randomBatch;
      return node;
    }
    function sourceLabel(id, label) {
      const check = choice(label, state.selected.has(id), on => {
        if (on) state.selected.add(id); else state.selected.delete(id);
        rememberRandomSources(state);
        refreshSources();
      });
      check.querySelector('input').setAttribute('data-tt-random-source', id);
      return check;
    }
    const direct = el('div','tt-pl-folder-row');
    direct.append(sourceLabel(ctx.folder, ctx.folder === ROOT ? '未分類曲' : '今開いているフォルダの曲'));
    sourceList.append(direct);
    for (const f of folders) sourceList.append(folderRow(f, id => openFolder(ctx, id), sourceLabel(f.id, f.name)));
    if (folders.length) sources.append(choice('選択したフォルダ内のフォルダも選択する', state.nested, on => {
      state.nested = on;
      rememberRandomSetting('nested', on);
      refreshSources();
    }));
    const controls = el('div', 'tt-pl-toolbar');
    const label = el('label', 'tt-pl-random-count');
    const number = el('input', 'form-input');
    number.type = 'number';
    number.min = '1';
    number.step = '1';
    number.value = String(saved.count);
    number.setAttribute('data-tt-random-count','');
    number.setAttribute('aria-label', 'ランダム選曲数');
    label.append(el('span', '', '曲数'), number);
    const settings = el('label', 'tt-pl-random-count');
    const gap = el('input', 'form-input');
    gap.type = 'number';
    gap.min = '0';
    gap.max = String(HISTORY_MAX);
    gap.step = '1';
    gap.value = String(proposalGap);
    gap.setAttribute('aria-label', '直近の提案から除外する曲数');
    gap.addEventListener('change', act(ctx, () => { if (!ctx.randomBatch) setGap(gap.value); }));
    settings.append(el('span', '', '直近の提案から除外'), gap, el('span', '', '曲'));
    const historyActions = el('div', 'tt-pl-history-actions');
    const historyList = el('ol', 'tt-pl-note tt-pl-history-list');
    historyList.id = `${ctx.uid}-proposal-history`;
    const historyToggle = button('提案履歴', () => {
      state.historyOpen = !state.historyOpen;
      updateHistoryList();
    });
    historyToggle.setAttribute('aria-controls', historyList.id);
    let resettingHistory = false;
    const historyReset = button('履歴をリセット', act(ctx, async () => {
      if (ctx.randomBatch || resettingHistory || !proposalHistory.length) return;
      if (!window.confirm('提案履歴をリセットしますか?')) return;
      resettingHistory = true;
      const scope = historyScope;
      state.syncControls();
      try {
        if (await changeHistory(scope, () => [])) say(ctx, 'リセットしました。');
      } finally {
        resettingHistory = false;
        state.syncControls();
      }
    }));
    historyActions.append(historyToggle, historyReset);
    const status = el('p', 'tt-pl-note');
    status.setAttribute('role', 'status');
    const result = el('p', 'tt-pl-note');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-label', 'ランダム選曲の結果');
    const preview = el('section', 'tt-pl-random-results');
    const previewTitle = el('h4', 'tt-pl-random-title');
    previewTitle.id = `${ctx.uid}-random-results`;
    preview.setAttribute('aria-labelledby', previewTitle.id);
    const previewList = el('div', 'tt-pl-list tt-pl-random-list');
    preview.append(previewTitle, previewList);
    let displayed = null;
    let pool = [];
    async function draw() {
      if (!number.isConnected || ctx.panel.hidden || ctx.host.hidden || ctx.host.classList.contains('is-hidden') || ctx.randomBatch || resettingHistory) return;
      const n = randomSongCount(number.value);
      if (n === null) throw new Error('曲数には自然数を入力してください。');
      rememberRandomSetting('count', n);
      if(opt.history)setGap(gap.value);
      const send = opt.propose && ctx.roomId && state.auto;
      if (send && ctx.proposals.size) throw new Error('送信中の提案が完了してから実行してください');
      const drawn = sampleSongs(pool, n);
      say(ctx, '');
      state.drawn = drawn;
      state.resultText = drawn.length ? `${drawn.length}曲を選びました。` : '選曲できる曲がありません。';
      if (send && drawn.length) {
        const batch = { choice: state, songs: drawn, waiting: new Set(drawn.map(song => song.id)),
          proposed: ctx.proposedInWindow, cancelled: false };
        ctx.randomBatch = batch;
        state.syncControls();
        state.syncResult();
        await runRandomBatch(ctx, batch);
      } else state.syncResult();
    }
    const stop = button('残りを停止', () => stopRandomBatch(ctx, true));
    controls.append(label);
    if (opt.propose && ctx.roomId) controls.append(choice('自動で提案', state.auto, on => {
      state.auto = on;
      rememberRandomSetting('auto', on);
    }), stop);
    state.syncControls = () => {
      const batch = ctx.randomBatch;
      number.readOnly = gap.disabled = !!batch;
      for (const input of checks) input.disabled = !!batch;
      stop.hidden = !batch;
      stop.disabled = !!batch?.cancelled;
      historyReset.disabled = !!batch || resettingHistory || !proposalHistory.length;
    };
    number.addEventListener('input', act(ctx, () => {
      if (ctx.randomBatch) return;
      const n = randomSongCount(number.value);
      if (n !== null) rememberRandomSetting('count', n);
      say(ctx, '');
    }));
    number.addEventListener('keydown', act(ctx, event => {
      if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) return draw();
      }
    }));
    function updateHistoryList() {
      historyToggle.textContent = proposalHistory.length ? `提案履歴（直近${Math.min(opt.historyCount, proposalHistory.length)}曲）` : '提案履歴（なし）';
      historyToggle.setAttribute('aria-expanded', String(!!state.historyOpen));
      historyList.hidden = !state.historyOpen || !proposalHistory.length;
      if(!historyList.hidden)historyList.replaceChildren(...proposalHistory.slice(-opt.historyCount).reverse().map(song=>{
        const label=()=>song.title+'（#'+song.id+'）', li=el('li','',label());
        if(song.title==='譜面 '+song.id)queueMicrotask(()=>requestInfo(ctx,song,li,()=>{li.textContent=label();}));
        return li;
      }));
      else historyList.replaceChildren();
    }
    state.syncHistory = (gapChanged = false) => {
      if (gapChanged) gap.value = String(proposalGap);
      const eligible = randomCandidates(db, state);
      pool = eligible.filter(song => !recentProposals.has(song.id));
      const excluded = eligible.length - pool.length;
      status.textContent = !state.selected.size ? '選曲元にチェックを入れてください。' : (pool.length ? `候補は${pool.length}曲です。` : '選曲できる曲がありません。') +
        (excluded ? ` 直近の提案履歴から${excluded}曲を除外しました。` : '');
      state.syncControls();
      updateHistoryList();
    };
    state.syncResult = () => {
      result.textContent = state.resultText;
      result.hidden = !state.resultText;
      if(!opt.drawn)return;
      if (displayed === state.drawn) return;
      displayed = state.drawn;
      previewTitle.textContent = `選曲した曲（${displayed.length}曲）`;
      if (!displayed.length) previewList.replaceChildren(el('p', 'tt-pl-note', '曲数欄でEnterを押すと、選んだ曲がここに並びます。'));
      else previewList.replaceChildren(...displayed.map(song => {
        const { row, actions } = songCard(song, true);
        hydrateRow(ctx,song,row,true);
        if (opt.propose && ctx.roomId) actions.prepend(proposalButton(ctx, song));
        return row;
      }));
      previewList.scrollTop = 0;
    };
    function refreshSources() {
      say(ctx, '');
      state.syncHistory();
    }
    options.append(controls, sources, status, result,
      el('p', 'tt-pl-note', ctx.roomId && opt.propose ? '曲数欄でEnterで選曲。「自動で提案」がオンなら続けて対戦ルームに送信します。' : '曲数欄でEnterで選曲'));
    if(opt.history)options.append(settings,
      el('p', 'tt-pl-note', 'ランダム選曲の候補から直近の提案を除外する曲数を指定します。0で無効。'), historyActions, historyList);
    panel.append(options);
    if(opt.drawn)panel.append(preview);
    state.syncHistory();
    state.syncResult();
    return panel;
  }

  function renderBrowse(ctx, db) {
    const open = id => openFolder(ctx, id);
    const folder = db.folders.find(f => f.id === ctx.folder);
    ctx.content.append(breadcrumb(db, ctx.folder, open));
    const controls = el('div', 'tt-pl-toolbar');
    if (folder) controls.append(button('上へ', () => open(folder.parent)));
    if(opt.folderEdit)controls.append(button('新規フォルダ', act(ctx, () => createFolder(ctx))));
    if (folder && opt.folderEdit) controls.append(button('名前を変更', act(ctx, () => renameFolder(ctx, folder))),
      button('フォルダを移動', () => {
        ctx.moveFolder = folder.parent;
        selectView(ctx, 'move');
      }), button('フォルダを削除', act(ctx, () => deleteFolder(ctx, folder))));
    const toggle = button(!ctx.randomVisible ? '選曲ツールを　開く' : '選曲ツールを閉じる', act(ctx, () => {
      const show = !ctx.randomVisible;
      GM_setValue(RANDOM_VISIBLE_KEY, show);
      ctx.randomVisible = show;
      say(ctx, !show && ctx.randomBatch ? ctx.randomChoice?.resultText || '' : '');
      redraw(ctx);
      ctx.content.querySelector('.tt-pl-random-toggle')?.focus({ preventScroll: true });
      if (show) focusPlaylistInput(ctx);
    }), 'tt-pl-btn tt-pl-random-toggle');
    toggle.setAttribute('aria-expanded', String(ctx.randomVisible));
    if(opt.random && ctx.kind!=='editor')controls.append(toggle);
    ctx.content.append(controls);
    const childFolders = children(db, ctx.folder);
    const random = opt.random && ctx.randomVisible ? renderRandom(ctx, db, childFolders) : null;
    if (random) {
      random.id = `${ctx.uid}-random`;
      toggle.setAttribute('aria-controls', random.id);
      ctx.content.append(random);
    }
    const list = el('div', 'tt-pl-list');
    if (!random && childFolders.length) {
      const sub = el('div','tt-pl-browse-folders');
      for (const f of childFolders) sub.append(folderRow(f, open));
      list.append(sub);
    }
    const stored = db.songs.filter(s => folder ? s.folders.includes(folder.id) : s.folders.length === 0)
      .sort((a, b) => b.savedAt - a.savedAt || a.title.localeCompare(b.title, 'ja'));
    if (!stored.length) {
      if (list.childElementCount) ctx.content.append(list);
      ctx.content.append(el('p', 'tt-pl-note', folder ? 'このフォルダに登録された譜面はありません。' : '未分類の譜面はありません'));
      return;
    }
    const tools = el('div', 'tt-pl-toolbar');
    const search = el('input', 'form-input');
    search.type = 'search';
    search.placeholder = 'この場所の曲を絞り込む';
    search.setAttribute('aria-label', search.placeholder);
    search.value = ctx.query;
    search.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
    const count = el('span', 'tt-pl-note');
    if(opt.localFilter)tools.append(search);
    tools.append(count);
    const songList = el('div', 'tt-pl-song-list');
    list.append(songList);
    let pendingQuery=0;
    const drawSongs = () => {
      for(const row of songList.children)ctx.lazy?.unobserve(row);
      closePicker(ctx);
      ctx.query = search.value;
      const words = normalize(ctx.query).trim().split(/\s+/).filter(Boolean);
      const songs = stored.filter(s => words.every(word => normalize(`${s.title} ${s.channel_name} ${s.id}`).includes(word)));
      count.textContent = `${songs.length}件`;
      songList.replaceChildren(...songs.map(song => songRow(ctx, song, db)));
      if (!songs.length) songList.append(el('p', 'tt-pl-note', '表示する譜面がありません。'));
    };
    const completeSearch=()=>{
      clearTimeout(pendingQuery);
      pendingQuery=setTimeout(()=>{
        if(!search.value.trim() || !search.isConnected || !opt.localFilter)return;
        const seq=search.value;
        let redraw=0;
        for(const song of stored){
          if(songInfo.has(song.id)){Object.assign(song,songInfo.get(song.id));continue;}
          requestInfo(ctx,song,search,()=>{
            if(redraw || seq!==search.value)return;
            redraw=setTimeout(()=>{redraw=0;if(search.isConnected && seq===search.value && activePicker?.ctx!==ctx)drawSongs();},160);
          });
        }
      },300);
    };
    search.addEventListener('input',()=>{drawSongs();completeSearch();});
    if(search.value)completeSearch();
    drawSongs();
    ctx.content.append(tools, list);
  }

  function renderMore(ctx, db) {
    const menu = el('div', 'tt-pl-more');
    const file = el('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.addEventListener('change', act(ctx, async () => {
      const selected = file.files?.[0];
      file.value = '';
      await restoreBackup(ctx, selected);
    }));
    if(opt.importList)menu.append(button('標準リストから取り込む', act(ctx, () => openImport(ctx))));
    if(opt.addId)menu.append(button('ID・URLで保存', act(ctx, () => addById(ctx))));
    if(opt.backup)menu.append(button('バックアップを書き出す', act(ctx, exportBackup)));
    if(opt.restore)menu.append(button('バックアップから復元', () => file.click()), file);
    ctx.content.append(el('p', 'tt-pl-note', `取り込み・ID指定の保存先：${pathOf(db, ctx.folder) || '未分類'}`), menu);
    if (ctx.view === 'import') {
      renderImport(ctx, db);
      ctx.content.append(button('閉じる', () => selectView(ctx, 'more')));
    }
  }

  function focusPlaylistInput(ctx) {
    if(!opt.autoFocus)return false;
    if (!ctx.panel.isConnected || ctx.panel.hidden || ctx.host.hidden || ctx.host.classList.contains('is-hidden')) return false;
    const input = ctx.view === 'search' ? ctx.searchUI?.input : ctx.view === 'browse' ?
      ctx.content.querySelector('.tt-pl-random-panel input[data-tt-random-count]') : null;
    if (!input || input.disabled || !input.getClientRects().length) return false;
    input.focus();
    if (ctx.view === 'browse') input.select?.();
    return true;
  }

  function selectView(ctx, view, focus = true) {
    if (view !== 'browse') stopRandomBatch(ctx);
    if (view !== 'search') stopSearch(ctx);
    if (VIEWS.some(([id]) => id === view)) rememberTab(ctx.kind, 'inner', view);
    ctx.view = view;
    say(ctx, '');
    redraw(ctx);
    if (view === 'search') resumeSearch(ctx);
    if (focus) focusPlaylistInput(ctx);
  }

  function redraw(ctx) {
    ctx.lazy?.disconnect();
    closePicker(ctx);
    try {
      const db = readDb();
      if (ctx.kind === 'detail') {
        ctx.content.replaceChildren();
        const saved = db.songs.find(s => s.id === ctx.song.id);
        ctx.tab.textContent = saved ? '拡張プレイリストの登録先' : '拡張プレイリストに保存';
        if (!ctx.panel.hidden) {
          ctx.detailPicker ||= membershipState(saved, ROOT);
          const area = el('div', 'tt-pl-picker');
          ctx.content.append(el('p', 'tt-pl-note', 'フォルダを開いて、保存先にチェックを入れてください。'), area);
          renderPicker(ctx, area, db, ctx.detailPicker, saved || ctx.song, 'detail', saved, () => toggleDetail(ctx, false));
        }
        return;
      }
      const folder = db.folders.find(f => f.id === ctx.folder);
      if (!folder && ctx.folder !== ROOT) {
        stopRandomBatch(ctx);
        changeBrowseFolder(ctx, ROOT);
      }
      if (ctx.view === 'move' && !folder) ctx.view = 'browse';
      const selected = ctx.view === 'import' ? 'more' : ctx.view === 'move' ? 'browse' : ctx.view;
      for (const [view, tab] of ctx.innerTabs) {
        tab.setAttribute('aria-selected', String(view === selected));
        tab.tabIndex = view === selected ? 0 : -1;
      }
      ctx.content.setAttribute('aria-labelledby', ctx.innerTabs.get(selected).id);
      if (ctx.view === 'search') { renderSearch(ctx, db); return; }
      ctx.content.replaceChildren();
      if (selected === 'more') renderMore(ctx, db);
      else if (ctx.view === 'move') renderMove(ctx, db, folder);
      else renderBrowse(ctx, db);
    } catch (error) {
      report(ctx, error);
    }
  }

  function redrawAll() {
    for (const ctx of mounted.values()) {
      if (ctx.panel.isConnected && (ctx.rendered || ctx.kind === 'detail')) redraw(ctx);
    }
  }

  function panelContext(kind, key, host) {
    const panel = el('section', 'tt-pl-panel');
    panel.setAttribute('aria-label', '拡張プレイリスト');
    panel.hidden = true;
    const status = el('p', 'tt-pl-note tt-pl-status');
    status.setAttribute('role', 'status');
    const content = el('div', 'tt-pl-panel-content');
    const uid = `tt-pl-${++serial}`;
    const previousView = tabPreferences()[`${kind}:inner`];
    const view = VIEWS.some(([id]) => id === previousView) ? previousView : 'browse';
    const ctx = { kind, key, host, uid, panel, status, content, folder: ROOT, view, query: '', searchText: '',
      randomVisible: kind !== 'detail' && savedRandomVisibility() };
    if (kind !== 'detail') {
      content.id = `${uid}-view`;
      content.setAttribute('role', 'tabpanel');
      const nav = el('div', 'tt-pl-tabs');
      nav.setAttribute('role', 'tablist');
      nav.setAttribute('aria-label', '操作');
      ctx.innerTabs = new Map();
      for (const [index, [view, label]] of VIEWS.entries()) {
        const tab = button(label, () => selectView(ctx, view));
        tab.id = `${uid}-${view}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', content.id);
        tab.addEventListener('keydown', event => {
          const next = { ArrowLeft: (index + VIEWS.length - 1) % VIEWS.length, ArrowRight: (index + 1) % VIEWS.length,
            Home: 0, End: VIEWS.length - 1 }[event.key];
          if (!Number.isInteger(next)) return;
          event.preventDefault();
          const nextView = VIEWS[next][0];
          selectView(ctx, nextView, false);
          if (nextView !== 'search' || !focusPlaylistInput(ctx)) ctx.innerTabs.get(nextView).focus();
        });
        ctx.innerTabs.set(view, tab);
        nav.append(tab);
      }
      panel.append(nav);
    }
    panel.append(status, content);
    mounted.set(key, ctx);
    return ctx;
  }

  function showPanel(ctx, show, focus = true) {
    const opening = show && ctx.panel.hidden;
    if (!show) {
      closePicker(ctx);
      if (!ctx.host.hidden && !ctx.host.classList.contains('is-hidden')) stopRandomBatch(ctx);
      stopSearch(ctx);
    }
    if (ctx.kind === 'room') ctx.host.toggleAttribute('data-tt-pl-room-open', show || ctx.played?.panel.hidden === false);
    ctx.panel.hidden = !show;
    ctx.tab.setAttribute('aria-pressed', String(show));
    if (show && !ctx.rendered) {
      ctx.rendered = true;
      redraw(ctx);
    }
    if (show && ctx.view === 'search') resumeSearch(ctx);
    if (opening && focus) focusPlaylistInput(ctx);
  }

  function hasAction(node, name) {
    return (node.getAttribute('data-action') || '').split(/\s+/).some(token => {
      const action = token.split('->').pop();
      const mapped=action.replace(/^bt-room#/,'battle-room#').replace(/^pl-list#/,'play-later#');
      return mapped === name || mapped.startsWith(name + ':');
    });
  }

  function playedAt(row) {
    const stamp = row.querySelector('time[datetime],.ph-date,[data-played-at],:scope > div:nth-child(4) > span');
    const raw = stamp?.getAttribute('datetime') || stamp?.getAttribute('data-played-at') || stamp?.textContent || row.textContent;
    const match = raw.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?/);
    if (!match) return {time:0,when:''};
    const [,y,m,d,h='00',min='00',sec='00'] = match;
    const zoned = /T\d{2}:\d{2}.*(?:Z|[+-]\d\d:?\d\d)$/i.test(raw.trim()) && Date.parse(raw);
    const time = zoned || Date.UTC(+y,+m-1,+d,+h-9,+min,+sec);
    const when = new Date(time+32400000).toISOString().slice(0,match[4]?16:10).replace('T',' ');
    return {time,when};
  }

  function playedEntries(doc, base) {
    const entries = [];
    const rows = doc.querySelectorAll('.play-history-row,.play-history-item,[data-controller~="delete-confirm"] > section > article,[data-play-history-id][data-movie-id]');
    for (const row of rows) {
      let id = movieId(row.getAttribute('data-movie-id'));
      let title = '';
      for (const a of row.querySelectorAll('a[href]')) {
        const url = localURL(a.getAttribute('href'),base);
        if (!url || (url.searchParams.get('tab') || 'typing') !== 'typing') continue;
        const path = url.pathname.replace(/\/$/,'');
        const key = movieId(path === HISTORY ? url.searchParams.get('movie_id') :
          path.match(/^\/(?:movie\/show|play\/typing)\/(\d+)(?:\/replay\/\d+)?$/)?.[1]);
        if (!key || (id && key !== id)) continue;
        id = key;
        if (!url.searchParams.has('replay') && !path.includes('/replay/') && a.title !== 'リプレイ') {
          title = a.textContent.trim();
          if (title) break;
        }
      }
      if (!id) continue;
      const image = row.querySelector('img');
      const song = movie({ ...songInfo.get(id), id,
        title: title || row.querySelector('.play-history-title')?.textContent || songInfo.get(id)?.title || image?.alt,
        thumbnail_url: thumbUrl(image?.getAttribute('src')) || thumbUrl(image?.getAttribute('data-src')) || songInfo.get(id)?.thumbnail_url });
      const score = row.querySelector('[title="スコア"]')?.textContent.trim().match(/\d+(?:\.\d+)?/)?.[0];
      entries.push({song,score,...playedAt(row)});
    }
    if (!entries.length) {
      if (doc.querySelector('input[type="password"],form[action*="/sign_in"]')) throw Error('ログイン後に再読み込みしてください。');
      if (rows.length || !doc.querySelector('[data-controller~="delete-confirm"],.play-history-list,.play-history-empty,.play-history-container')) {
        throw Error('プレイ履歴を読み取れませんでした。履歴ページを確認してください。');
      }
    }
    return entries;
  }

  function makePlayedPanel(ctx, activate) {
    const tab = button('プレイ履歴',activate,'room-search-tab tt-pl-tab tt-pl-played-tab');
    const panel = el('section','tt-pl-panel tt-pl-played');
    panel.id = ctx.uid+'-played';
    panel.setAttribute('aria-label','プレイ履歴');
    panel.setAttribute('data-tt-pl-room-panel','played');
    tab.setAttribute('aria-controls',panel.id);
    tab.setAttribute('aria-pressed','false');
    panel.hidden = true;
    const bar = el('div','tt-pl-toolbar');
    const refresh = button('再読み込み',()=>load(false));
    const count = el('span','tt-pl-note');
    const status = el('p','tt-pl-note tt-pl-status');
    status.setAttribute('role','status');
    const info = el('p','tt-pl-note tt-pl-status');
    info.setAttribute('aria-live','polite');
    const list = el('div','tt-pl-list');
    list.setAttribute('aria-label','最近のプレイ順');
    const more = button('もっと読み込む',()=>load(true),'tt-pl-btn tt-pl-more-pages');
    const historyLink = el('a','tt-pl-btn','履歴ページ');
    historyLink.href = historyURL();
    historyLink.target = '_blank';
    historyLink.rel = 'noopener noreferrer';
    bar.append(el('strong','','最近のプレイ順'),count,refresh,historyLink);
    panel.append(bar,info,status,list,more);
    let records = new Map(), next = null, pages = 0, request = null;

    function update() {
      const busy = !!request;
      refresh.disabled = more.disabled = busy;
      more.hidden = !next;
      list.hidden = records.size === 0;
      count.textContent = pages ? records.size+'曲（'+pages+'ページ分）' : '';
      panel.setAttribute('aria-busy',String(busy));
    }

    function draw(reset) {
      const top = reset ? 0 : list.scrollTop;
      const sorted = [...records.values()].sort((a,b)=>b.time-a.time);
      const rows = sorted.map(({song,score,when})=>{
        const {row,info,actions} = songCard(song);
        row.setAttribute('data-tt-played-id',song.id);
        const stamp = [when,opt.meta && score && score+'点'].filter(Boolean).join('　');
        if (stamp) info.prepend(el('span','tt-pl-when',stamp));
        if (opt.propose && ctx.roomId) actions.prepend(proposalButton(ctx,song));
        return row;
      });
      list.replaceChildren(...rows);
      list.scrollTop = top;
    }

    async function load(append) {
      if (request || panel.hidden || (append && !next)) return;
      const url = append ? next : historyURL();
      const pending = request = new AbortController();
      const timeout = setTimeout(()=>pending.abort(),20000);
      status.textContent = '';
      info.textContent = 'プレイ履歴を読み込んでいます…';
      update();
      try {
        requireRoom(ctx);
        const doc = await readPlayResource(url,pending.signal);
        if (pending !== request || !panel.isConnected || panel.hidden || roomIdFor(ctx.host) !== ctx.roomId) return;
        const entries = playedEntries(doc,url);
        const combined = append ? new Map(records) : new Map();
        for (const item of entries) {
          const old = combined.get(item.song.id);
          if (!old || item.time > old.time) combined.set(item.song.id,item);
        }
        const previous = records.size;
        records = combined;
        next = nextHistory(doc,url);
        pages = append ? pages+1 : 1;
        draw(!append);
        info.textContent = !records.size ? 'タイピングのプレイ履歴はありません。' :
          append && previous === records.size ? 'このページに新しい譜面はありません。' :
          '同じ譜面は最新のプレイのみ表示しています。';
        if (!opt.propose) info.textContent += ' 提案するには「選曲・提案」で曲の提案をオンにしてください。';
      } catch (error) {
        if (pending !== request) return;
        info.textContent = pending.signal.aborted ? '読み込みがタイムアウトしました。もう一度お試しください。' :
          error?.message || 'プレイ履歴を読み込めませんでした。';
      } finally {
        clearTimeout(timeout);
        if (pending === request) {request = null;update();}
      }
    }

    function show(visible, reset = false) {
      panel.hidden = !visible;
      tab.classList.toggle('active',visible);
      tab.setAttribute('aria-pressed',String(visible));
      if (!visible) {
        request?.abort();
        request = null;
        if (reset) {
          records.clear();
          pages = 0;
          next = null;
          list.replaceChildren();
          status.textContent = info.textContent = '';
        } else if (pages) info.textContent = '';
        update();
      } else if (!pages) load(false);
    }
    return {tab,panel,status,show};
  }

  function mountRoom(tabs) {
    if (mounted.has(tabs)) return;
    const modern=tabs.closest(modernModal);
    const nativeTabs = [...tabs.querySelectorAll(modern?':scope > button[data-action]':'button.room-search-tab')];
    const search = nativeTabs.find(b => hasAction(b, 'battle-room#switchToSearch'));
    const later = nativeTabs.find(b => hasAction(b, 'battle-room#switchToPlayLater'));
    if (!search || !later) return;
    const modalContent = modern?.lastElementChild || tabs.closest('.tv-modal-content');
    const host = tabs.closest(MODAL) || modalContent ||
      tabs.closest('.tv-modal-body') || tabs.parentElement;
    if (!host) return;
    tabs.querySelectorAll('.tt-pl-tab').forEach(stale => stale.remove());
    tabs.parentElement.querySelectorAll(':scope > [data-tt-pl-room-panel]').forEach(stale => stale.remove());
    const ctx = panelContext('room', tabs, host);
    ctx.anchor = tabs;
    ctx.nativeTabs = [search, later];
    ctx.roomId = roomIdFor(host);
    ctx.proposals = new Map();
    ctx.proposedInWindow = new Set();
    ctx.previous = search;
    const selected=b=>modern?b.getAttribute('aria-pressed')==='true':b.classList.contains('active');
    function setSelected(b,value){
      if(modern)b.setAttribute('aria-pressed',String(value));
      else b.classList.toggle('active',value);
    }
    const activateExtension = (mode, remember = true) => {
      if (host.hidden || host.classList.contains('is-hidden')) return;
      const extended = mode === 'extended';
      if (remember) rememberTab('room', 'outer', mode);
      ctx.previous = ctx.nativeTabs.find(selected) || ctx.previous;
      for (const b of ctx.nativeTabs) setSelected(b,false);
      tab.classList.toggle('active',extended);
      ctx.played?.show(!extended);
      if (extended && ctx.rendered && ctx.panel.hidden && ctx.view === 'browse') redraw(ctx);
      showPanel(ctx,extended);
    };
    const tab = button('拡張プレイリスト', () => activateExtension('extended'), 'room-search-tab tt-pl-tab');
    tab.setAttribute('aria-pressed', 'false');
    ctx.panel.id = ctx.uid+'-playlist';
    tab.setAttribute('aria-controls',ctx.panel.id);
    ctx.tab = tab;
    if (opt.roomPlayHistory) ctx.played = makePlayedPanel(ctx,()=>activateExtension('played'));
    host.classList.add('tt-pl-modal');
    if(opt.wide)modalContent?.setAttribute('data-tt-pl-wide', '');
    if (later.parentElement === tabs) later.after(tab);
    else tabs.append(tab);
    ctx.panel.setAttribute('data-tt-pl-room-panel', '');
    if(modern){
      tabs.parentElement.append(ctx.panel);
      tabs.setAttribute('data-tt-song-tabs','');
    }else tabs.after(ctx.panel);
    if (ctx.played) {
      tab.after(ctx.played.tab);
      ctx.panel.after(ctx.played.panel);
    }
    let wasOpen = false;
    function leave(mode) {
      if (mode) rememberTab('room', 'outer', mode);
      tab.classList.remove('active');
      ctx.played?.show(false,!mode);
      showPanel(ctx,false);
    }
    function updateVisibleTab() {
      if (host.hidden || host.classList.contains('is-hidden')) {
        if (wasOpen) leave();
        wasOpen = false;
        return;
      }
      if (wasOpen) return;
      wasOpen = true;
      ctx.proposedInWindow = new Set();
      if (!ctx.randomBatch) say(ctx, '');
      syncProposalButtons(ctx);
      const saved = tabPreferences()['room:outer'];
      if (saved === 'extended' || (saved === 'played' && ctx.played)) {
        activateExtension(saved,false);
        return;
      }
      const native = saved === 'later' ? later : saved === 'search' ? search : null;
      if (native && !selected(native)) native.click();
    }
    const listener = new MutationObserver(updateVisibleTab);
    listener.observe(host, { attributes: true, attributeFilter: ['class', 'hidden'] });
    const selectSearch = () => leave('search');
    const selectLater = () => leave('later');
    search.addEventListener('click', selectSearch);
    later.addEventListener('click', selectLater);
    ctx.disconnect = () => {
      listener.disconnect();
      search.removeEventListener('click', selectSearch);
      later.removeEventListener('click', selectLater);
      if ((!ctx.panel.hidden || ctx.played?.panel.hidden === false) && ctx.previous?.isConnected) setSelected(ctx.previous,true);
      if (ctx.played) {
        ctx.played.show(false,true);
        ctx.played.tab.remove();
        ctx.played.panel.remove();
      }
      tabs.removeAttribute('data-tt-song-tabs');
      host.removeAttribute('data-tt-pl-room-open');
      host.classList.remove('tt-pl-modal');
      modalContent?.removeAttribute('data-tt-pl-wide');
    };
    updateVisibleTab();
  }

  function mountStandard(host) {
    if (mounted.has(host)) return;
    const list = host.querySelector(LATER_LIST);
    if (!list) return;
    const ctx = panelContext('standard', host, host);
    ctx.anchor = list;
    host.classList.add('tt-pl-standard');
    const nav = el('div', 'tt-pl-nav');
    nav.setAttribute('aria-label', 'あとでプレイの表示');
    const select = (show, remember = true) => {
      if (remember) rememberTab('standard', 'outer', show ? 'extended' : 'standard');
      host.toggleAttribute('data-tt-pl-show-saved', show);
      stock.setAttribute('aria-pressed', String(!show));
      showPanel(ctx, show, remember);
    };
    const stock = button('標準リスト', () => select(false));
    const tab = button('拡張プレイリスト', () => select(true), 'tt-pl-btn tt-pl-tab');
    ctx.tab = tab;
    ctx.nav = nav;
    nav.append(stock, tab);
    list.before(nav);
    list.after(ctx.panel);
    select(tabPreferences()['standard:outer'] === 'extended', false);
    ctx.disconnect = () => {
      host.classList.remove('tt-pl-standard');
      host.removeAttribute('data-tt-pl-show-saved');
    };
  }

  function detailId() {
    return movieId(location.pathname.match(/^\/movie\/show\/(\d+)\/?$/)?.[1]);
  }

  function detailAnchor(id) {
    const native = [...document.querySelectorAll(DETAIL_ADD)].find(node =>
      (node.getAttribute('data-play-later-movie-id-param')||node.getAttribute('data-pl-list-movie-id-param')) === id &&
      (node.matches('[data-play-later-target~="addBtn"],[data-pl-list-target~="addBtn"]') || hasAction(node, 'play-later#toggle')));
    return document.querySelector(DETAIL_CTA) || native || document.querySelector('main h1, h1');
  }

  function detailSong(id, page = document) {
    return movie({
      id,
      title: page.querySelector('meta[property="og:title"]')?.content ||
        page.querySelector('main h1, h1')?.textContent || page.title,
      thumbnail_url: page.querySelector('meta[property="og:image"]')?.content
    });
  }

  function toggleDetail(ctx, open) {
    if (open) ctx.song = detailSong(ctx.song.id);
    ctx.detailPicker = null;
    ctx.panel.hidden = !open;
    ctx.tab.setAttribute('aria-expanded', String(open));
    say(ctx, '');
    redraw(ctx);
  }

  function mountDetail(anchor, id) {
    if (!anchor || mounted.has(anchor)) return;
    const ctx = panelContext('detail', anchor, anchor.parentElement);
    ctx.anchor = anchor;
    ctx.song = detailSong(id);
    const wrap = el('div', 'tt-pl-detail');
    ctx.nav = wrap;
    ctx.tab = button('拡張プレイリストに保存', act(ctx, () => {
      try {
        toggleDetail(ctx, ctx.panel.hidden);
      } catch (error) {
        ctx.panel.hidden = false;
        ctx.tab.setAttribute('aria-expanded', 'true');
        report(ctx, error);
      }
    }));
    ctx.tab.setAttribute('aria-expanded', 'false');
    wrap.append(ctx.tab, ctx.panel);
    anchor.after(wrap);
    redraw(ctx);
  }


  let editor = null;
  function closeEditor(restore = true) {
    if (!editor) return;
    const ctx = editor;
    editor = null;
    remove(ctx);
    if (restore && ctx.anchor.isConnected) ctx.anchor.focus({ preventScroll:true });
  }

  function openEditor(link) {
    if (editor) return;
    const dialog = el('dialog', 'tt-pl-editor');
    dialog.id = 'tt-pl-editor';
    dialog.setAttribute('data-turbo-temporary', '');
    dialog.setAttribute('aria-labelledby', 'tt-pl-editor-title');
    const title = el('strong', '', '拡張プレイリストを編集');
    title.id = 'tt-pl-editor-title';
    const close = button('×', () => closeEditor(), 'tt-pl-editor-close');
    close.setAttribute('aria-label', '閉じる');
    const header = el('header', 'tt-pl-editor-head');
    header.append(title, close);
    const body = el('div','tt-pl-editor-body');
    const ctx = panelContext('editor', dialog, dialog);
    editor = ctx;
    ctx.anchor = ctx.tab = link;
    ctx.randomVisible = false;
    ctx.disconnect = () => {
      if (editor === ctx) editor = null;
      link.setAttribute('aria-expanded', 'false');
      if (dialog.open) dialog.close();
      dialog.remove();
    };
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (activePicker?.ctx === ctx) closePicker(ctx, true);
      else closeEditor();
    });
    dialog.addEventListener('close', () => { if (editor === ctx) closeEditor(); });
    for (const event of ['keydown','keyup']) dialog.addEventListener(event, e => e.stopPropagation());
    body.append(ctx.panel);
    dialog.append(header, body);
    document.body.append(dialog);
    dialog.showModal();
    link.setAttribute('aria-expanded','true');
    showPanel(ctx, true);
    link.removeAttribute('aria-pressed');
  }

















  document.addEventListener('click', e => {
    const link = e.target.closest?.('.tta-nav .tt-pl-editor-link');
    if (!link) return;
    e.preventDefault();
    e.stopPropagation();
    openEditor(link);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== ' ' || !e.target.matches?.('.tta-nav .tt-pl-editor-link')) return;
    e.preventDefault();
    openEditor(e.target);
  }, true);
  document.addEventListener('turbo:before-render', () => closeEditor(false));
  window.addEventListener('pagehide', () => closeEditor(false));


  function remove(ctx) {
    ctx.lazy?.disconnect();
    closePicker(ctx);
    stopRandomBatch(ctx);
    stopSearch(ctx);
    ctx.disconnect?.();
    ctx.nav?.remove();
    if (ctx.kind !== 'editor') ctx.tab.remove();
    ctx.panel.remove();
    mounted.delete(ctx.key);
  }

  function mount() {
    if (suspended) return;
    if(opt.history && opt.roomList && opt.propose)useHistoryRoom(roomIdFor(document.querySelector(ROOM_CONTROLLER)));
    const id = detailId();
    const anchor = id ? detailAnchor(id) : null;
    for (const ctx of mounted.values()) {
      if (!ctx.key.isConnected || !ctx.host.isConnected || !ctx.anchor.isConnected ||
          !ctx.tab.isConnected || !ctx.panel.isConnected ||
          (ctx.kind === 'detail' && (ctx.anchor !== anchor || ctx.song.id !== id)) ||
          (ctx.kind === 'room' && (roomIdFor(ctx.host) !== ctx.roomId ||
            (ctx.played && (!ctx.key.contains(ctx.played.tab) || !ctx.host.contains(ctx.played.panel))) ||
            !ctx.key.contains(ctx.tab) || ctx.nativeTabs.some(tab => !ctx.key.contains(tab))))) remove(ctx);
    }
    for (const [root, layout] of roomLayouts) {
      if (!root.isConnected || !roomIdFor(root)) removeRoomLayout(root, layout);
    }

    if(opt.order || opt.roomInvite || opt.fixedRoomChat)document.querySelectorAll(ROOM_CONTENT).forEach(mountRoomLayout);
    if(opt.roomList)document.querySelectorAll(ROOM_TABS).forEach(mountRoom);
    if(opt.laterList)document.querySelectorAll(LATER_PANEL).forEach(mountStandard);
    if (opt.detail && anchor) mountDetail(anchor, id);
  }

  function scheduleMount() {
    if (mounting || suspended) return;
    mounting = true;
    requestAnimationFrame(() => { mounting = false; mount(); });
  }

  const mountNodes = [ROOM_LOG,INVITE_BUTTON,START_BUTTON,'.tt-room-height-controls','[data-tt-room-panel="chat"] > h2','[data-tt-invite-slot]','[data-controller~="bt-room"] > header','[data-action*="tp-set#open"]','.tt-pl-editor-link', '.room-content,[data-tt-order],[data-bt-room-target~="playerList"],[data-battle-navigation-room]', ROOM_CONTROLLER, ROOM_TABS, MODAL, '.room-search-tab', '[data-tt-pl-room-panel]', '[data-action*="bt-room#switchTo"]',
    LATER_PANEL, LATER_LIST, DETAIL_ADD, DETAIL_CTA, 'h1', '.tt-pl-nav', '.tt-pl-tab', '.tt-pl-detail'].join(', ');
  function touchesMount(element) {
    return element instanceof Element && (element.matches(mountNodes) || !!element.querySelector(mountNodes));
  }

  new MutationObserver(records => {
    if (records.some(record => record.type === 'attributes' ||
      (record.target instanceof Element && record.target.isConnected && record.target.matches(ROOM_CONTENT)) ||
      [...record.addedNodes, ...record.removedNodes].some(touchesMount))) scheduleMount();
  }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['data-battle-room-target', 'data-play-later-target', 'data-movie-detail-target',
      'data-play-later-movie-id-param', 'data-battle-room-room-id-value', 'data-action', 'data-section',
      'data-pl-list-target','data-mv-page-target','data-bt-room-target','data-pl-list-movie-id-param','data-bt-room-room-id-value']
  });
  document.addEventListener('click', event => {
    if (activePicker && !activePicker.trigger.contains(event.target) && !activePicker.popup.contains(event.target)) closePicker();
    const target = event.target instanceof Element && event.target.closest(ROOM_SEARCH_OPENER);
    if (!target || !hasAction(target, 'battle-room#openSongSearch')) return;
    suspended = false;
    scheduleMount();
  }, true);
  document.addEventListener('scroll', queuePickerPosition, { capture: true, passive: true });
  window.addEventListener('resize', queuePickerPosition);
  window.addEventListener('popstate', scheduleMount);
  for (const event of ['turbo:render', 'turbo:load']) {
    document.addEventListener(event, () => { suspended = false; scheduleMount(); });
  }
  document.addEventListener('turbo:before-cache', () => {
    suspended = true;
    for (const ctx of mounted.values()) remove(ctx);
    for (const [root, layout] of roomLayouts) removeRoomLayout(root, layout);
  });
  GM_addValueChangeListener(KEY, (_key, _old, _new, remote) => { if (remote) redrawAll(); });
  GM_addValueChangeListener(ROOM_ORDER_KEY, (_key, _old, _new, remote) => { if (remote) scheduleMount(); });
  GM_addValueChangeListener(HISTORY_KEY, (_key, _old, value, remote) => {
    if (!remote) return;
    const saved = historyState(value);
    if (!historyScope || saved.roomId !== historyScope.roomId) return;
    proposalHistory = saved.entries;
    refreshHistory();
  });
  GM_addValueChangeListener(GAP_KEY, (_key, _old, value, remote) => {
    if (!remote) return;
    proposalGap = gapValue(value) ?? GAP_DEFAULT;
    refreshHistory(true);
  });
  mount();
})();

(() => {
  'use strict';
  if(!opt.monthly)return;
  if (window.top !== window) return;
  const monthly = path => /^\/discover\/monthly\/?$/.test(path);
  const links = 'nav.pagination-plate a.page-link[href],main nav[aria-label*="ページ"] a[href],main nav a[href*="page="],main a:is([rel~="prev"],[rel~="next"])[href]';
  const applied = new WeakMap();

  function preserveFilters(nodes) {
    const current = new URL(location.href);
    if (!monthly(current.pathname)) return;
    const carry = current.searchParams;
    carry.delete('page');
    const hasFilters = !!carry.toString();
    for (const node of nodes) {
      const href = node.getAttribute('href');
      if (!href || href.startsWith('#')) continue;
      const before = applied.get(node);
      const source = before?.next === href ? before.source : href;
      if (!hasFilters) {
        applied.delete(node);
        if (href !== source) node.setAttribute('href', source);
        continue;
      }
      let target;
      try { target = new URL(source, current.href); } catch { continue; }
      if (target.origin !== current.origin || !monthly(target.pathname)) continue;
      const page = target.searchParams.get('page');
      if (page !== null && !/^[1-9]\d*$/.test(page)) continue;
      const query = new URLSearchParams(carry);
      for (const [name, value] of target.searchParams) {
        if (name !== 'page' && !carry.has(name)) query.append(name, value);
      }
      if (page !== null && page !== '1') query.set('page', page);
      target.search = query.toString();
      const next = target.pathname + target.search + target.hash;
      if (next === source) applied.delete(node);
      else applied.set(node, { source, next });
      if (next !== href) node.setAttribute('href', next);
    }
  }

  const observer = new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.target.matches(links)) changed.add(record.target);
      } else {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(links)) changed.add(node);
          for (const link of node.querySelectorAll(links)) changed.add(link);
        }
      }
    }
    if (changed.size) preserveFilters(changed);
  });

  function refresh() {
    observer.disconnect();
    if (!monthly(location.pathname)) return;
    preserveFilters(document.querySelectorAll(links));
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
  }

  document.addEventListener('turbo:render', refresh);
  document.addEventListener('turbo:load', refresh);
  refresh();
})();

GM_addStyle(String.raw`
html[data-tt-hide-chat-reactions] :is(
  .lobby-chat-msg-reactions,
  .lobby-chat-msg-react-btn,
  .le-chat-msg-reactions,
  .le-chat-msg-react-btn,
  .room-chat-msg-reactions,
  .room-chat-msg-react-btn
) {
  display: none !important;
}
    ${opt.color?`
.lobby-chat-msg-user[data-tt-user-color-id],
.le-chat-msg-user[data-tt-user-color-id],
.room-chat-msg-user[data-tt-user-color-id] {
  display: inline-block;
  box-sizing: border-box;
  margin-inline: 1px 3px;
  padding: 1px 6px;
  border: 1px solid hsl(var(--tt-user-hue) 68% 38%);
  border-radius: 999px;
  background-color: hsl(var(--tt-user-hue) 78% 86%);
  color: hsl(var(--tt-user-hue) 72% 20%) !important;
  font-weight: 700;
  line-height: 1.45;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 35%);
}
.lobby-chat-msg-user[data-tt-user-color-id]:hover,
.le-chat-msg-user[data-tt-user-color-id]:hover,
.room-chat-msg-user[data-tt-user-color-id]:hover {
  background-color: hsl(var(--tt-user-hue) 82% 79%);
}
    `:''}
.lobby-chat-msg-user[data-tt-following]::after,
.le-chat-msg-user[data-tt-following]::after,
.room-chat-msg-user[data-tt-following]::after {
  content: "★";
  color: #b16a00;
  text-shadow: 0 1px 0 rgb(255 255 255 / 60%);
}
.tt-user-profile-button {
  display: inline-block;
  box-sizing: border-box;
  margin-inline: 4px;
  padding: 2px 7px;
  border: 1px solid #54708f;
  border-radius: 5px;
  background: #f4f8fc;
  color: #244b73 !important;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.3;
  text-decoration: none !important;
  vertical-align: middle;
  cursor: pointer;
}
.tt-user-profile-button:hover {
  background: #dcecff;
  border-color: #315f8e;
}
.tt-user-profile-button:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
}
.tt-reaction-quantity-controls {
  display: flex !important;
  flex-wrap: wrap;
  align-items: center;
  flex: 0 0 100%;
  box-sizing: border-box;
  width: 100%;
  gap: 8px;
  margin: 0 0 8px;
  padding: 8px 10px;
  border: 1px solid #6b7280;
  border-radius: 6px;
  background: var(--card-bg,#f4f8fc);
  color: var(--text-primary,#111827);
  font-size: 0.82rem;
}
.tt-reaction-quantity-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  white-space: nowrap;
}
.tt-reaction-quantity-input {
  box-sizing: border-box;
  width: 72px;
  padding: 4px 6px;
  border: 1px solid #6b7280;
  border-radius: 5px;
  background: #fff;
  color: #111827;
  font: inherit;
  text-align: right;
}
.tt-reaction-quantity-input:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 1px;
}
.tt-reaction-quantity-status {
  min-width: 6em;
  color: inherit;
  font-weight: 600;
}
.tt-reaction-quantity-status.is-error {
  color: #e26352;
}
.tt-reaction-quantity-controls.is-sending {
  opacity: 0.7;
  pointer-events: none;
}
.tt-prepurchase-bulk-controls {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: 5px;
}
.tt-prepurchase-bulk-input {
  box-sizing: border-box;
  width: 72px;
  padding: 4px 6px;
  border: 1px solid #61705a;
  border-radius: 5px;
  background: #11180f;
  color: #f2f7ef;
  font: inherit;
  text-align: right;
}
.tt-prepurchase-bulk-button {
  box-sizing: border-box;
  padding: 5px 8px;
  border: 1px solid #5f843d;
  border-radius: 5px;
  background: #172611;
  color: #cfeeaf;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
}
.tt-prepurchase-bulk-button:hover {
  background: #263c1b;
}
.tt-prepurchase-bulk-input:focus-visible,
.tt-prepurchase-bulk-button:focus-visible {
  outline: 2px solid #8dcc56;
  outline-offset: 1px;
}
.tt-prepurchase-bulk-status {
  max-width: 13em;
  color: #a9dc7f;
  font-size: 0.72rem;
  font-weight: 600;
}
.tt-prepurchase-bulk-status.is-error {
  color: #ff8b82;
}
.tt-prepurchase-bulk-controls.is-sending {
  opacity: 0.65;
  pointer-events: none;
}
.tt-user-profile-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 8px;
  vertical-align: middle;
}
.tt-user-follow-button,
.tt-user-nickname-button {
  box-sizing: border-box;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
}
.tt-user-follow-button {
  border: 1px solid #3478bd;
  background: #eaf4ff;
  color: #17578f;
}
.tt-user-follow-button:hover {
  background: #d5eaff;
}
.tt-user-follow-button.is-following {
  border-color: #9a7318;
  background: #ffedb8;
  color: #694800;
}
.tt-user-follow-button.is-following::before {
  content: "★";
}
.tt-user-nickname-button {
  border: 1px solid #6b7280;
  background: #f7f7f8;
  color: #374151;
}
.tt-user-nickname-button:hover,
.tt-user-nickname-button.has-nickname {
  background: #e8eaed;
  border-color: #4b5563;
}
.tt-user-follow-button:focus-visible,
.tt-user-nickname-button:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
}
.lobby-chat-msg[data-tt-blocked],
.le-chat-msg[data-tt-blocked],
.room-chat-msg[data-tt-blocked] {
  display: none !important;
}
.tt-user-block-button {
  box-sizing: border-box;
  padding: 5px 10px;
  border: 1px solid #b33a3a;
  border-radius: 6px;
  background: #fff0f0;
  color: #8f2020;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
}
.tt-user-block-button:hover {
  background: #ffe0e0;
}
.tt-user-block-button.is-blocked {
  border-color: #555;
  background: #e8e8e8;
  color: #333;
}
.tt-user-block-button:focus-visible {
  outline: 2px solid #d33;
  outline-offset: 2px;
}
.tt-user-list-panel {
  position: fixed;
  top: 52px;
  right: 12px;
  z-index: 2147483001;
  width: min(360px, calc(100vw - 24px));
  max-height: min(70vh, 560px);
  overflow: auto;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #bbb;
  border-radius: 10px;
  background: #fff;
  color: #222;
  font-family: sans-serif;
  font-size: 13px;
  box-shadow: 0 6px 24px rgba(0,0,0,.18);
  user-select: none;
}
.tt-user-list-panel[hidden] {
  display: none !important;
}
.tt-user-list-panel h3 {
  margin: 0 0 8px;
  padding: 3px 0 6px;
  font-size: 15px;
}
.tt-user-list-search {
  box-sizing: border-box;
  width: 100%;
  margin: 0 0 8px;
  padding: 7px 9px;
  border: 1px solid #aaa;
  border-radius: 6px;
  background: #fff;
  color: #222;
  font: inherit;
}
.tt-user-list-search:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 1px;
}
.tt-user-list-search-status {
  margin: 0 0 7px;
  color: #666;
  font-size: 11px;
}
.tt-user-list-empty {
  margin: 8px 0;
  color: #666;
}
.tt-user-list-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 0;
  border-top: 1px solid #eee;
}
.tt-user-list-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tt-user-list-name-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.tt-user-online-status {
  flex: none;
  font-size: 11px;
  font-weight: 700;
}
.tt-user-online-status.is-online {
  color: #16833a;
}
.tt-user-online-status.is-offline {
  color: #8a8a8a;
}
.tt-user-list-name-line > span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tt-user-list-name small {
  display: block;
  color: #777;
  font-size: 11px;
}
.tt-user-list-action {
  flex: none;
  padding: 4px 7px;
  border: 1px solid #999;
  border-radius: 5px;
  background: #f8f8f8;
  cursor: pointer;
  font-size: 11px;
}
.tt-user-list-action:hover {
  background: #eaeaea;
}
@media (max-width: 700px) {
  .tt-user-profile-actions {
    display: flex;
    width: fit-content;
    margin-top: 7px;
    margin-left: 0;
  }
  .tt-reaction-quantity-controls {
    width: 100%;
    margin-top: 6px;
    margin-left: 0;
    padding-left: 0;
  }
  .tt-prepurchase-bulk-controls {
    flex-wrap: wrap;
  }
}
`);

(() => {
"use strict";
if(window.top!==window||document.documentElement.hasAttribute("data-tt-assist-combined-v006"))return;
document.documentElement.setAttribute("data-tt-assist-combined-v006","");
const MESSAGE_SELECTOR=[".lobby-chat-msg",".le-chat-msg",".room-chat-msg",nativeRows].join(", ");
const profileTitle='.profile-header .profile-username,#profile-content > header h1,[data-controller~="profile"] > header h1';
function chatParts(row){
  if(!row.matches(nativeRows))return;
  const log=row.parentElement;
  const [user,text]=row.children;
  if(user?.tagName!=='SPAN'||text?.tagName!=='SPAN')return;
  const prefix=log.closest('[data-controller~="bt-lobby"],[data-controller~="v-lobby"]')?'lobby':
    log.closest('[data-controller~="lv-show"],[data-controller~="lv-lobby"]')?'le':'room';
  const base=prefix+'-chat-msg';
  const mark=(el,name)=>{if(el && !el.classList.contains(name))el.classList.add(name);};
  mark(row,base);mark(user,base+'-user');mark(text,base+'-text');
  mark(row.querySelector(':scope > time'),base+'-time');
  mark(row.querySelector(':scope > button[data-reported-user-id]'),'chat-report-btn');
}
const USER_SELECTOR=[".lobby-chat-msg-user",".le-chat-msg-user",".room-chat-msg-user"].join(", ");
const REPORT_SELECTOR=["button[data-reported-user-id]",".chat-report-btn[data-reported-user-id]",".room-chat-report-btn[data-reported-user-id]"].join(", ");
const PROFILE_BUTTON_CLASS="tt-user-profile-button";
const OLD_FAVORITE_BUTTON_CLASS="tt-user-favorite-button";
const PROFILE_ACTIONS_CLASS="tt-user-profile-actions";
const FOLLOW_BUTTON_CLASS="tt-user-follow-button";
const NICKNAME_BUTTON_CLASS="tt-user-nickname-button";
const BLOCK_BUTTON_CLASS="tt-user-block-button";
const LISTS_TOOLBAR_CLASS="tt-user-lists-toolbar";
const LIST_PANEL_CLASS="tt-user-list-panel";
const REACTION_SHOP_SELECTOR='[data-lv-show-target~="reactionShop"],[data-live-event-target~="reactionShop"]';
const REACTION_CARD_SELECTOR='button[data-slot-id]:is([data-action*="lv-show#pressSlot"],[data-action*="live-event#pressSlot"])';
const REACTION_CONTROLS_CLASS="tt-reaction-quantity-controls";
const REACTION_QUANTITY_CLASS="tt-reaction-quantity-input";
const REACTION_STATUS_CLASS="tt-reaction-quantity-status";
const MAX_REACTION_QUANTITY=opt.bulkMax;
const PREPURCHASE_SECTION_SELECTOR='[data-controller~="lv-prebuy"][data-lv-prebuy-event-id-value],.lh-prepurchase-section[data-live-event-prepurchase-event-id-value]';
const PREPURCHASE_ITEM_SELECTOR=".lh-prepurchase-item";
const PREPURCHASE_CONTROLS_CLASS="tt-prepurchase-bulk-controls";
const PREPURCHASE_INPUT_CLASS="tt-prepurchase-bulk-input";
const PREPURCHASE_BUTTON_CLASS="tt-prepurchase-bulk-button";
const PREPURCHASE_STATUS_CLASS="tt-prepurchase-bulk-status";
const PROCESSED_ATTRIBUTE="data-tt-assist-user-id";
const ORIGINAL_NAME_ATTRIBUTE="data-tt-original-user-name";
const FOLLOWING_ATTRIBUTE="data-tt-following";
const STORAGE_KEY="ttFollowedUsers";
const LEGACY_STORAGE_KEY="ttUserFavorites";
const BLOCKED_STORAGE_KEY="ttBlockedUsers";
const USER_NAMES_STORAGE_KEY="ttUserNames";
const HIDE_CHAT_REACTIONS_KEY="ttHideChatReactions";
let followedUsers={};
let blockedUsers={};
let hideChatReactions=false;
const knownUserNames=new Map();
const lastSeenByUser=new Map();
const wsOnlineUsers=new Set();
let wsPresenceAvailable=false;
let wsHookInstalled=false;
let userListsPanel=null;
let reactionRequestPending=false;
let prepurchaseRequestPending=false;

function colorFromUserId(userId) {
  const numericId=Number(userId);
  if(Number.isSafeInteger(numericId)&&numericId>=0)return(numericId*137.50776405003785)%360;
  let hash=2166136261;
  for(const character of String(userId)){
    hash^=character.codePointAt(0);
    hash=Math.imul(hash,16777619);
  }
  return(hash>>>0)%360;
}

function getUserState(userId) {
  const storedState=followedUsers[userId];
  return{
    following:storedState?.following===true,
    nickname:typeof storedState?.nickname==="string"?storedState.nickname.trim():""
  };
}

function isUserBlocked(userId) {
  return blockedUsers[userId]===true;
}

function applyBlockState(message,userId) {
  if(!opt.block)return;
  if(!(message instanceof Element)||!userId)return;
  const blocked=isUserBlocked(userId);
  message.hidden=blocked;
  message.toggleAttribute("data-tt-blocked",blocked);
  if(blocked&&activeUserMenu?.trigger.closest(MESSAGE_SELECTOR)===message)closeUserMenu();
  const button=message.querySelector(`.${BLOCK_BUTTON_CLASS}`);
  if(button){
    button.textContent=blocked?"ブロック解除":"ブロック";
    button.classList.toggle("is-blocked",blocked);
    button.setAttribute("aria-pressed",String(blocked));
    button.title=blocked?"このユーザーのブロックを解除":"このユーザーのチャットを非表示にします";
  }
}

function getOriginalName(userName) {
  let originalName=userName.getAttribute(ORIGINAL_NAME_ATTRIBUTE);
  if(originalName===null){
    originalName=userName.textContent.trim();
    userName.setAttribute(ORIGINAL_NAME_ATTRIBUTE,originalName);
  }
  return originalName;
}

function applyUserState(userName,userId) {
  const originalName=getOriginalName(userName);
  const state={...getUserState(userId)};
  if(!opt.star)state.following=false;
  if(!opt.nick)state.nickname="";
  if(state.nickname){
    userName.textContent=`${originalName}/${state.nickname}${state.following?" ":""}`;
  }else if(state.following){
    userName.textContent=`${originalName}/`;
  }else{
    if(userName.textContent.trim()!==originalName)userName.textContent=originalName;
  }
  userName.toggleAttribute(FOLLOWING_ATTRIBUTE,state.following);
  if(!opt.tooltip)return;
  const titleLines=[`TypingTube上の名前: ${originalName}`,`ユーザーID: ${userId}`];
  if(state.following)titleLines.unshift("フォロー中");
  if(state.nickname)titleLines.splice(state.following?1:0,0,`独自の名前: ${state.nickname}`);
  userName.title=titleLines.join("\n");
  userName.setAttribute("aria-label",`${originalName}`+`${state.nickname?`、独自の名前は${state.nickname}`:""}`+`${state.following?"、フォロー中":""}、ユーザーID ${userId}`);
}

// 表示名と独自名は別に管理し、フォロー・ブロックの旧データ形式を維持する。
const storedNames=new Map();
const changedNames=new Set();
let nameWriteQueued=false;
function tracksName(id){
  return followedUsers[id]?.following===true || blockedUsers[id]===true;
}
function genuineName(id,value){
  const text=typeof value==='string'?value:value?.name??value?.userName??value?.username;
  if(typeof text!=='string')return '';
  const name=text.trim();
  if(!name || name==='このユーザー' || name===id ||
    /^(?:ユーザー\s*ID|ID)\s*[:：#]?\s*\d+$/i.test(name))return '';
  return name;
}
function readSavedNames(names){
  if(!names || typeof names!=='object' || Array.isArray(names))return;
  storedNames.clear();
  for(const [id,value] of Object.entries(names)){
    if(!/^\d+$/.test(id))continue;
    const name=genuineName(id,value);
    if(!name)continue;
    storedNames.set(id,name);
    if(tracksName(id) && !changedNames.has(id))knownUserNames.set(id,name);
  }
}
function flushNames(){
  nameWriteQueued=false;
  if(!changedNames.size)return;
  try{
    // 同一フレームの履歴をまとめ、他タブで追加された名前も残す。
    const previous=GM_getValue(USER_NAMES_STORAGE_KEY,{});
    const names=previous && typeof previous==='object' && !Array.isArray(previous)?{...previous}:{};
    let modified=false;
    for(const id of changedNames){
      const name=tracksName(id)?knownUserNames.get(id):'';
      if(name){
        if(names[id]!==name){names[id]=name;modified=true;}
      }else if(!tracksName(id) && Object.hasOwn(names,id)){
        delete names[id];modified=true;
      }
    }
    if(modified)GM_setValue(USER_NAMES_STORAGE_KEY,names);
    readSavedNames(names);
    changedNames.clear();
    if(userListsPanel && !userListsPanel.hidden)renderUserLists();
  }catch(err){console.warn('表示名を保存できませんでした。',err);}
}
function syncUserName(userId){
  const id=String(userId);
  if(!/^\d+$/.test(id))return;
  const tracked=tracksName(id);
  if(tracked && !knownUserNames.has(id) && storedNames.has(id))knownUserNames.set(id,storedNames.get(id));
  if(tracked?(!knownUserNames.has(id)||knownUserNames.get(id)===storedNames.get(id)):!storedNames.has(id))return;
  changedNames.add(id);
  if(!nameWriteQueued){nameWriteQueued=true;queueMicrotask(flushNames);}
}
function rememberName(userId,value){
  const id=String(userId);
  if(!/^\d+$/.test(id))return;
  const name=genuineName(id,value);
  if(!name)return;
  knownUserNames.set(id,name);
  if(tracksName(id))syncUserName(id);
}

const pendingProfiles=new Set();
const profileCooldown=new Map();
let profileRun=0;
async function loadProfileNames(){
  const mode=userListsPanel.dataset.mode||'follow';
  const token=++profileRun;
  const queue=getUserListIds(mode).filter(id=>!knownUserNames.has(id)&&/^\d+$/.test(id)&&!(profileCooldown.get(id)>Date.now()));
  async function worker(){
    while(queue.length && token===profileRun && userListsPanel.isConnected && !userListsPanel.hidden){
      const id=queue.shift();
      if(pendingProfiles.has(id)||knownUserNames.has(id))continue;
      pendingProfiles.add(id);
      const path='/user/'+id;
      try{
        const res=await fetch(path,{credentials:'same-origin',mode:'same-origin',headers:{Accept:'text/html'}});
        if(res.status===429){profileRun++;break;}
        if(!res.ok || (res.url && new URL(res.url).pathname.replace(/\/$/,'')!==path))continue;
        const page=new DOMParser().parseFromString(await res.text(),'text/html');
        const header=page.querySelector(profileTitle+',.profile-username');
        const name=header && getProfileUserName(header);
        if(name && name!=='このユーザー' && !knownUserNames.has(id)){
          rememberName(id,name);
          if(userListsPanel.isConnected && !userListsPanel.hidden)renderUserLists();
        }
      }catch{}finally{pendingProfiles.delete(id);profileCooldown.set(id,Date.now()+60000);}
    }
  }
  await Promise.all([worker(),worker()]);
}

function leanUsers(users){
  const result={};
  for(const [id,record] of Object.entries(normalizeStoredUsers(users))){
    result[id]=record.nickname?{...(record.following?{following:true}:{}),nickname:record.nickname}:{following:true};
  }
  return result;
}

function markUserOnline(userId) {
  if(!opt.online || !opt.lists)return;
  if(!userId)return;
  lastSeenByUser.set(String(userId),Date.now());
  if(userListsPanel && !userListsPanel.hidden)renderUserLists();
}

function isUserOnline(userId) {
  if(!opt.online)return false;
  const key=String(userId);
  if(wsPresenceAvailable)return wsOnlineUsers.has(key);
  const lastSeen=lastSeenByUser.get(key);
  return Number.isFinite(lastSeen)&&Date.now()-lastSeen<=opt.seenMinutes*60*1000;
}

function getOnlineSortKey(userId) {
  const lastSeen=lastSeenByUser.get(String(userId));
  return Number.isFinite(lastSeen)?lastSeen:0;
}

function getKnownUserName(userId) {
  return knownUserNames.get(String(userId))||`ユーザーID ${userId}`;
}

function normalizeWsUserId(value) {
  if(value==null)return null;
  if(typeof value==="number"&&Number.isSafeInteger(value)&&value>=0)return String(value);
  if(typeof value==="string"&&/^\d+$/.test(value.trim()))return value.trim();
  return null;
}

function collectWsUserIds(value,output=new Set()) {
  if(value==null)return output;
  if(Array.isArray(value)){
    value.forEach(item=>collectWsUserIds(item,output));
    return output;
  }
  if(typeof value!=="object")return output;
  const directKeys=["userId","user_id","userid","uid","memberId","member_id","playerId","player_id"];
  for(const key of directKeys){
    const id=normalizeWsUserId(value[key]);
    if(id)output.add(id);
  }
  for(const key of Object.keys(value)){
    if(/^\d+$/.test(key)&&value[key]===true)output.add(key);
  }
  const collectionKeys=["users","online","onlineUsers","online_users","participants","members","players","userList","user_list"];
  for(const[key,child]of Object.entries(value)){
    if(collectionKeys.includes(key))collectWsUserIds(child,output);
  }
  return output;
}

function classifyPresenceEvent(root) {
  if(!root||typeof root!=="object")return null;
  const text=JSON.stringify(root).toLowerCase();
  const typeText=[root.type,root.event,root.action,root.kind,root.name,root.topic].filter(value=>typeof value==="string").join(" ").toLowerCase();
  const hasPresenceWord=/presence|online|offline|connect|disconnect|join|leave|member|participant/.test(typeText);
  if(!hasPresenceWord&&!/("online"|"offline"|"onlineusers"|"online_users"|"participants"|"members")/.test(text))return null;
  const ids=collectWsUserIds(root);
  if(!ids.size)return null;
  const isOffline=/offline|disconnect|disconnected|leave|left|removed/.test(typeText);
  const isSnapshot=/snapshot|onlineusers|online_users|participants|members|userlist|user_list/.test(typeText)||Object.prototype.hasOwnProperty.call(root,"online")||Object.prototype.hasOwnProperty.call(root,"onlineUsers")||Object.prototype.hasOwnProperty.call(root,"online_users");
  return{ids,isOffline,isSnapshot};
}

function handleWebSocketPayload(raw) {
  if(typeof raw!=="string"||!raw.trim())return;
  let parsed;
  try{
    parsed=JSON.parse(raw);
  }catch(_){
    return;
  }
  const candidates=Array.isArray(parsed)?parsed:[parsed];
  let changed=false;
  for(const root of candidates){
    const event=classifyPresenceEvent(root);
    if(!event)continue;
    wsPresenceAvailable=true;
    if(event.isSnapshot)wsOnlineUsers.clear();
    for(const id of event.ids){
      if(event.isOffline){
        if(wsOnlineUsers.delete(id))changed=true;
      }else if(!wsOnlineUsers.has(id)){
        wsOnlineUsers.add(id);
        changed=true;
      }
    }
  }
  if(changed||wsPresenceAvailable)renderUserLists();
}

function installWebSocketMonitor() {
  window.addEventListener("message",event=>{
    if(event.source!==window||!event.data||event.data.source!=="TT_WS_MONITOR")return;
    if(event.data.kind==="hook_installed"){
      wsHookInstalled=event.data.payload?.ok===true;
      renderUserLists();
      return;
    }
    if(event.data.kind==="message")handleWebSocketPayload(event.data.payload?.data);
  });
}

function normalizeUserSearch(value) {
  return String(value??"").normalize("NFKC").toLocaleLowerCase("ja-JP").trim();
}

function getUserListIds(mode) {
  return mode==="follow"?Object.entries(followedUsers).filter(([,state])=>state?.following===true).map(([userId])=>userId):Object.keys(blockedUsers);
}

function filterUserListIds(ids,query) {
  const normalizedQuery=normalizeUserSearch(query);
  if(!normalizedQuery)return ids;
  return ids.filter(userId=>{
    const name=getKnownUserName(userId);
    return normalizeUserSearch(name).includes(normalizedQuery)||String(userId).includes(normalizedQuery);
  });
}

function createUserListItem(userId,type) {
  const item=document.createElement("div");
  item.className="tt-user-list-item";
  const name=document.createElement("div");
  name.className="tt-user-list-name";
  const nameLine=document.createElement("div");
  nameLine.className="tt-user-list-name-line";
  const status=document.createElement("span");
  status.className=isUserOnline(userId)?"tt-user-online-status is-online":"tt-user-online-status is-offline";
  status.textContent=isUserOnline(userId)?"● オンライン":"● オフライン";
  status.title=wsPresenceAvailable?`TypingTube通信からオンライン状態を判定しています`:(isUserOnline(userId)?`WebSocketのオンライン情報が見つかるまで、${opt.seenMinutes}分以内の発言を基準にしています`:`WebSocketのオンライン情報が見つかるまで、${opt.seenMinutes}分以内の発言を確認できていません`);
  const displayName=document.createElement("span");
  displayName.textContent=getKnownUserName(userId);
  if(opt.online)nameLine.append(status);
  nameLine.append(displayName);
  const id=document.createElement("small");
  id.textContent=`ID: ${userId}`;
  name.append(nameLine,id);
  const profile=document.createElement("a");
  profile.className="tt-user-list-action";
  profile.href=`/user/${encodeURIComponent(userId)}`;
  profile.target="_blank";
  profile.rel="noopener noreferrer";
  profile.textContent="プロフィール";
  const action=document.createElement("button");
  action.type="button";
  action.className="tt-user-list-action";
  action.textContent="解除";
  if(type==="follow"){
    action.title="フォローを解除";
    action.addEventListener("click",async()=>{
      await toggleFollow(userId);
      renderUserLists();
    });
  }else{
    action.title="ブロックを解除";
    action.addEventListener("click",async()=>{
      await toggleBlock(userId);
      renderUserLists();
    });
  }
  item.append(name,profile,action);
  return item;
}

function renderUserLists() {
  if(!userListsPanel)return;
  const mode=userListsPanel.dataset.mode||"follow";
  const title=userListsPanel.querySelector(".tt-user-list-title");
  const body=userListsPanel.querySelector(".tt-user-list-body");
  const search=userListsPanel.querySelector(".tt-user-list-search");
  const searchStatus=userListsPanel.querySelector(".tt-user-list-search-status");
  if(!title||!body)return;
  const query=search?.value||"";
  const allIds=getUserListIds(mode);
  const ids=filterUserListIds(allIds,query);
  const titleText=title.querySelector(".tt-user-list-title-text");
  if(titleText)titleText.textContent=mode==="follow"?"フォローしている人":"ブロックしている人";
  if(searchStatus)searchStatus.textContent=query.trim()?`${ids.length}人 / ${allIds.length}人`:`${allIds.length}人`;
  body.replaceChildren();
  ids.sort((a,b)=>{
    const aOnline=isUserOnline(a);
    const bOnline=isUserOnline(b);
    if(aOnline!==bOnline)return aOnline?-1:1;
    const aSeen=getOnlineSortKey(a);
    const bSeen=getOnlineSortKey(b);
    if(aSeen!==bSeen)return bSeen-aSeen;
    return getKnownUserName(a).localeCompare(getKnownUserName(b),"ja");
  });
  if(allIds.length===0){
    const empty=document.createElement("p");
    empty.className="tt-user-list-empty";
    empty.textContent=mode==="follow"?"フォローしている人はいません。":"ブロックしている人はいません。";
    body.append(empty);
    return;
  }
  if(ids.length===0){
    const empty=document.createElement("p");
    empty.className="tt-user-list-empty";
    empty.textContent=`「${query}」に一致するユーザーはいません。`;
    body.append(empty);
    return;
  }
  ids.forEach(userId=>body.append(createUserListItem(userId,mode)));
}

let activeUserMenu=null;
let commentPopup=null;
let listsPopup=null;
let composerScanPending=false;
let menuEventsStarted=false;
const composerMenus=new Map();
const chatInputs=':is(input,textarea):is('+chatTarget('chatInput')+')';
const CHAT_MENU_FIELDS=chatInputs+',input[placeholder],textarea[placeholder]';
let composerResizeObserver=null;

function applyChatReactionVisibility() {
  document.documentElement.toggleAttribute('data-tt-hide-chat-reactions',hideChatReactions);
  const button=listsPopup?.querySelector('.tt-chat-reactions-toggle');
  if(button){
    button.textContent=hideChatReactions?'リアクションを表示':'リアクションを非表示';
    button.setAttribute('aria-pressed',String(hideChatReactions));
    button.title=hideChatReactions?'リアクション関係のボタンを表示':'リアクション関係のボタンを非表示';
  }
}

async function toggleChatReactionVisibility() {
  const next=!hideChatReactions;
  try{
    await GM_setValue(HIDE_CHAT_REACTIONS_KEY,next);
    hideChatReactions=next;
    applyChatReactionVisibility();
    positionUserMenu();
  }catch(error){
    console.error('リアクション表示設定を保存できませんでした。',error);
    window.alert('リアクション表示設定を保存できませんでした。');
  }
}

function makeMenuButton(text,className,label) {
  const button=document.createElement('button');
  button.type='button';
  button.className=className;
  button.textContent=text;
  button.title=label;
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-haspopup','menu');
  button.setAttribute('aria-expanded','false');
  return button;
}

function closeUserMenu(returnFocus=false) {
  if(!activeUserMenu)return;
  const{trigger,popup}=activeUserMenu;
  popup.hidden=true;
  trigger.setAttribute('aria-expanded','false');
  activeUserMenu=null;
  if(returnFocus&&trigger.isConnected)trigger.focus();
}

function positionUserMenu() {
  if(!activeUserMenu)return;
  const{trigger,popup}=activeUserMenu;
  if(!trigger.isConnected||trigger.getClientRects().length===0||trigger.closest('[hidden], [data-tt-blocked]')){
    closeUserMenu();
    return;
  }
  const rect=trigger.getBoundingClientRect();
  const width=Math.min(popup.offsetWidth||220,window.innerWidth-16);
  const height=popup.offsetHeight||90;
  const below=window.innerHeight-rect.bottom-14;
  const above=rect.top-14;
  const useAbove=below<Math.min(height,160)&&above>below;
  popup.style.maxHeight=`${Math.max(40,useAbove?above:below)}px`;
  popup.style.left=`${Math.max(8,Math.min(rect.right-width,window.innerWidth-width-8))}px`;
  popup.style.top=`${Math.max(8,useAbove?rect.top-Math.min(height,above)-6:rect.bottom+6)}px`;
}

function showUserMenu(trigger,popup) {
  closeUserMenu();
  if(!popup.isConnected)document.body.append(popup);
  popup.style.removeProperty('display');
  popup.hidden=false;
  trigger.setAttribute('aria-expanded','true');
  if(popup.id)trigger.setAttribute('aria-controls',popup.id);
  activeUserMenu={trigger,popup};
  positionUserMenu();
}

function getCommentPopup() {
  if(commentPopup)return commentPopup;
  const popup=document.createElement('div');
  popup.className='tt-user-popup tt-comment-popup';
  popup.id='tt-comment-user-menu';
  popup.hidden=true;
  popup.setAttribute('role','menu');
  const profile=document.createElement('a');
  profile.className='tt-menu-item';
  profile.textContent='プロフィール';
  profile.target='_blank';
  profile.rel='noopener noreferrer';
  profile.setAttribute('role','menuitem');
  profile.addEventListener('click',()=>closeUserMenu());
  const block=document.createElement('button');
  block.type='button';
  block.className='tt-menu-item';
  block.setAttribute('role','menuitem');
  block.addEventListener('click',event=>{
    event.preventDefault();
    const id=popup.dataset.userId;
    closeUserMenu();
    void toggleBlock(id);
  });
  popup.append(profile,block);
  document.body.append(popup);
  commentPopup=popup;
  return popup;
}

function openUserList(mode) {
  if(!userListsPanel)createUserListsToolbar();
  if(!userListsPanel)return;
  const trigger=activeUserMenu?.trigger||document.querySelector('.tt-composer-meatball');
  if(!trigger)return;
  userListsPanel.dataset.mode=mode;
  const search=userListsPanel.querySelector('.tt-user-list-search');
  if(search)search.value='';
  renderUserLists();
  showUserMenu(trigger,userListsPanel);
  void loadProfileNames();
  search?.focus();
}

function createUserListsToolbar() {
  if(!opt.lists)return;
  if(!userListsPanel||!userListsPanel.isConnected){
    const panel=document.createElement('div');
    panel.className=LIST_PANEL_CLASS+' tt-user-popup';
    panel.id='tt-user-list-popup';
    panel.hidden=true;
    panel.dataset.mode='follow';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','フォロー・ブロック中');
    const title=document.createElement('h3');
    title.className='tt-user-list-title';
    const titleText=document.createElement('span');
    titleText.className='tt-user-list-title-text';
    const close=document.createElement('button');
    close.type='button';
    close.className='tt-user-list-action';
    close.textContent='閉じる';
    close.addEventListener('click',()=>closeUserMenu(true));
    title.append(titleText,close);
    const tabs=document.createElement('div');
    tabs.className='tt-list-tabs';
    for(const[mode,label]of[['follow','フォロー中'],['block','ブロック中']]){
      const tab=document.createElement('button');
      tab.type='button';
      tab.className='tt-user-list-action';
      tab.textContent=label;
      tab.addEventListener('click',()=>{
        panel.dataset.mode=mode;
        void loadProfileNames();
        search.value='';
        renderUserLists();
        positionUserMenu();
      });
      tabs.append(tab);
    }
    const search=document.createElement('input');
    search.type='search';
    search.className='tt-user-list-search';
    search.placeholder='ユーザー名・IDで検索';
    search.setAttribute('aria-label','ユーザー名・IDで検索');
    search.addEventListener('input',()=>{
      renderUserLists();
      positionUserMenu();
    });
    const count=document.createElement('div');
    count.className='tt-user-list-search-status';
    count.setAttribute('aria-live','polite');
    const body=document.createElement('div');
    body.className='tt-user-list-body';
    panel.append(title,tabs,search,count,body);
    document.body.append(panel);
    userListsPanel=panel;
  }
  if(!listsPopup||!listsPopup.isConnected){
    const popup=document.createElement('div');
    popup.className='tt-user-popup tt-lists-popup';
    popup.id='tt-follow-block-menu';
    popup.hidden=true;
    popup.setAttribute('role','menu');
    for(const[mode,label]of[['follow','★ フォロー一覧'],['block','ブロック一覧']]){
      const button=document.createElement('button');
      button.type='button';
      button.className='tt-menu-item';
      button.textContent=label;
      button.setAttribute('role','menuitem');
      button.addEventListener('click',()=>openUserList(mode));
      popup.append(button);
    }
    document.body.append(popup);
    listsPopup=popup;
    const reactionsButton=document.createElement('button');
    reactionsButton.type='button';
    reactionsButton.className='tt-menu-item tt-chat-reactions-toggle';
    reactionsButton.setAttribute('role','menuitem');
    reactionsButton.addEventListener('click',event=>{
      event.preventDefault();
      event.stopPropagation();
      void toggleChatReactionVisibility();
    });
    popup.append(reactionsButton);
  }
  applyChatReactionVisibility();
  decorateChatComposers();
}

function editableTextboxRect(input) {
    if(
      !input.matches(CHAT_MENU_FIELDS)||
      (input.tagName==='INPUT'&&input.type!=='text')||
      (!input.matches(chatInputs) && (input.getAttribute('placeholder')||'').normalize('NFKC').trim()!=='メッセージを入力...')||
      input.disabled||
      input.readOnly||
      input.matches(':disabled')||
      input.closest('[role="search"], [role="searchbox"], [hidden], [inert], [aria-hidden="true"]')
    )return null;

    if(!input.isConnected||!input.getClientRects().length||input.closest('search,[data-controller~="search"],.is-hidden'))return null;
  
    const style=window.getComputedStyle(input);
    if(
      style.display==='none'||
      style.visibility==='hidden'||
      style.visibility==='collapse'||
      Number(style.opacity)===0
    )return null;
  
    const rect=input.getBoundingClientRect();
    if(rect.width<48||rect.height<20)return null;
  
    for(let parent=input.parentElement;parent;parent=parent.parentElement){
      const parentStyle=window.getComputedStyle(parent);
      if(
        parentStyle.display==='none'||
        parentStyle.visibility==='hidden'||
        parentStyle.visibility==='collapse'||
        Number(parentStyle.opacity)===0
      )return null;
    }

  return rect;
}

function positionTextboxMenus() {
  for(const[input,entry]of composerMenus){
    const rect=editableTextboxRect(input);
    let visible=!!rect;
    if(rect){
      const size=Math.min(32,rect.height-4);
      const left=rect.right-size-3;
      const top=rect.top+Math.min(4,(rect.height-size)/2);
      let clipLeft=0;
      let clipTop=0;
      let clipRight=window.innerWidth;
      let clipBottom=window.innerHeight;

      for(let parent=input.parentElement;parent;parent=parent.parentElement){
        const style=window.getComputedStyle(parent);
        const bounds=parent.getBoundingClientRect();

        if(/auto|scroll|hidden|clip/.test(style.overflowX)){
          clipLeft=Math.max(clipLeft,bounds.left);
          clipRight=Math.min(clipRight,bounds.right);
        }

        if(/auto|scroll|hidden|clip/.test(style.overflowY)){
          clipTop=Math.max(clipTop,bounds.top);
          clipBottom=Math.min(clipBottom,bounds.bottom);
        }
      }

      visible=left>=clipLeft&&top>=clipTop&&left+size<=clipRight&&top+size<=clipBottom;

      if(visible&&typeof document.elementsFromPoint==='function'){
        const hit=document.elementsFromPoint(left+size/2,top+size/2)
          .find(element=>!element.classList.contains('tt-composer-meatball'));
        visible=hit===input||!!(hit&&input.contains(hit));
      }

      entry.button.style.left=`${left}px`;
      entry.button.style.top=`${top}px`;
      entry.button.style.setProperty('--tt-textbox-menu-size',`${size}px`);
    }

    if(entry.button.hidden!==!visible)entry.button.hidden=!visible;
    if(!visible&&activeUserMenu?.trigger===entry.button)closeUserMenu();
  }
}

function decorateChatComposers() {
  if(!opt.lists)return;
  for(const element of document.querySelectorAll('[data-tt-chat-composer-row]')){
    element.toggleAttribute('data-tt-chat-composer-row',false);
  }

  for(const className of['tt-chat-composer-row','tt-chat-composer-field','tt-chat-composer-send']){
    for(const element of document.querySelectorAll('.'+className)){
      element.classList.toggle(className,false);
    }
  }

  for(const input of document.querySelectorAll('.tt-textbox-menu-field, [data-tt-textbox-menu]')){
    if(composerMenus.has(input))continue;
    input.classList.remove('tt-textbox-menu-field');
    input.removeAttribute('data-tt-textbox-menu');
    input.style.removeProperty('--tt-textbox-original-padding');
  }

  const retained=new Set(Array.from(composerMenus.values(),entry=>entry.button));

  for(const button of document.querySelectorAll('.tt-composer-meatball')){
    if(!retained.has(button)){
      if(activeUserMenu?.trigger===button)closeUserMenu();
      button.remove();
    }
  }

  for(const[input,entry]of composerMenus){
    if(editableTextboxRect(input)&&entry.button.isConnected)continue;
    if(activeUserMenu?.trigger===entry.button)closeUserMenu();
    entry.button.remove();
    input.classList.remove('tt-textbox-menu-field');
    input.removeAttribute('data-tt-textbox-menu');

    if(entry.paddingValue){
      input.style.setProperty('--tt-textbox-original-padding',entry.paddingValue,entry.paddingPriority);
    }else{
      input.style.removeProperty('--tt-textbox-original-padding');
    }

    composerResizeObserver?.unobserve(input);
    composerMenus.delete(input);
  }

  if(!composerResizeObserver&&typeof ResizeObserver==='function'){
    composerResizeObserver=new ResizeObserver(scheduleComposerMenus);
  }

  for(const input of document.querySelectorAll(CHAT_MENU_FIELDS)){
    if(composerMenus.has(input)||!editableTextboxRect(input))continue;

    const paddingValue=input.style.getPropertyValue('--tt-textbox-original-padding');
    const paddingPriority=input.style.getPropertyPriority('--tt-textbox-original-padding');
    const padding=window.getComputedStyle(input).paddingRight||'0px';

    input.style.setProperty('--tt-textbox-original-padding',padding);
    input.classList.add('tt-textbox-menu-field');
    input.setAttribute('data-tt-textbox-menu','');

    const button=makeMenuButton('…','tt-composer-meatball','フォロー・ブロック一覧');
    button.hidden=true;
    document.body.append(button);

    composerMenus.set(input,{button,paddingValue,paddingPriority});
    composerResizeObserver?.observe(input);

    button.addEventListener('click',event=>{
      event.preventDefault();
      event.stopPropagation();

      if(!editableTextboxRect(input)){
        scheduleComposerMenus();
        return;
      }

      if(activeUserMenu?.trigger===button){
        closeUserMenu();
        return;
      }

      showUserMenu(button,listsPopup);
    });
  }

  positionTextboxMenus();
}

function scheduleComposerMenus() {
  if(!opt.lists)return;
  if(composerScanPending)return;
  composerScanPending=true;
  window.requestAnimationFrame(()=>{
    composerScanPending=false;
    decorateChatComposers();
    if(activeUserMenu)positionUserMenu();
  });
}

function startUserMenuEvents() {
  if(menuEventsStarted)return;
  menuEventsStarted=true;

  document.addEventListener('pointerdown',event=>{
    if(
      activeUserMenu&&
      !activeUserMenu.trigger.contains(event.target)&&
      !activeUserMenu.popup.contains(event.target)
    )closeUserMenu();
  });

  document.addEventListener('keydown',event=>{
    if(!activeUserMenu)return;

    if(event.key==='Escape'){
      event.preventDefault();
      closeUserMenu(true);
    }else if(
      ['ArrowDown','ArrowUp','Home','End'].includes(event.key)&&
      (activeUserMenu.trigger===event.target||activeUserMenu.popup.contains(event.target))&&
      !event.target.matches('input, textarea')
    ){
      const items=Array.from(activeUserMenu.popup.querySelectorAll('[role="menuitem"]'));
      if(!items.length)return;
      event.preventDefault();
      const index=items.indexOf(document.activeElement);
      const next=event.key==='Home'?0:event.key==='End'?items.length-1:
        (index+(event.key==='ArrowUp'?-1:1)+items.length)%items.length;
      items[next].focus();
    }
  });

  window.addEventListener('resize',positionUserMenu);
  window.addEventListener('resize',scheduleComposerMenus);
  window.addEventListener('scroll',positionTextboxMenus,true);
  window.addEventListener('scroll',positionUserMenu,true);
  document.addEventListener('turbo:before-cache',()=>closeUserMenu());
}

function getProfileUserId() {
  const match=location.pathname.match(/^\/user\/(\d+)\/?$/);
  return match?match[1]:null;
}

function getProfileUserName(profileUsername) {
  const directText=Array.from(profileUsername.childNodes)
    .filter(node=>node.nodeType===Node.TEXT_NODE)
    .map(node=>node.textContent.trim())
    .filter(Boolean)
    .join(" ");
  const name=profileUsername.querySelector(':scope > span:not(.tt-user-profile-actions,.battle-rating-badge,[data-tier])');
  return directText || name?.textContent.trim() || "このユーザー";
}

function updateProfileActions(actions,userId) {
  const state=getUserState(userId);
  const followButton=actions.querySelector(`.${FOLLOW_BUTTON_CLASS}`);
  const nicknameButton=actions.querySelector(`.${NICKNAME_BUTTON_CLASS}`);
  const blockButton=actions.querySelector(`.${BLOCK_BUTTON_CLASS}`);

  if(followButton){
    followButton.textContent=state.following?"フォロー中":"フォロー";
    followButton.classList.toggle("is-following",state.following);
    followButton.setAttribute("aria-pressed",String(state.following));
    followButton.title=state.following?"フォローを解除します":"ユーザーをフォローします(★)";
  }

  if(nicknameButton){
    nicknameButton.textContent=state.nickname?"独自の名前を変更":"独自の名前を設定";
    nicknameButton.classList.toggle("has-nickname",Boolean(state.nickname));
    nicknameButton.title=state.nickname?`現在の独自名: ${state.nickname}（空欄で送信して未登録に上書き）`:"自分のブラウザ内だけで表示する名前を設定";
  }

  if(blockButton){
    const blocked=isUserBlocked(userId);
    blockButton.textContent=blocked?"ブロック解除":"ブロック";
    blockButton.classList.toggle("is-blocked",blocked);
    blockButton.setAttribute("aria-pressed",String(blocked));
    blockButton.title=blocked?"このユーザーのブロックを解除":"チャット発言が非表示になります";
  }
}

function refreshUser(userId) {
  document.querySelectorAll(`[${PROCESSED_ATTRIBUTE}]`).forEach(userName=>{
    if(userName.getAttribute(PROCESSED_ATTRIBUTE)===userId){
      applyUserState(userName,userId);
      const message=userName.closest(MESSAGE_SELECTOR);
      if(message)applyBlockState(message,userId);
    }
  });
  document.querySelectorAll(`.${PROFILE_ACTIONS_CLASS}`).forEach(actions=>{
    if(actions.dataset.userId===userId)updateProfileActions(actions,userId);
  });
}

function refreshAllUsers() {
  document.querySelectorAll(`[${PROCESSED_ATTRIBUTE}]`).forEach(userName=>{
    const userId=userName.getAttribute(PROCESSED_ATTRIBUTE);
    if(userId){
      applyUserState(userName,userId);
      const message=userName.closest(MESSAGE_SELECTOR);
      if(message)applyBlockState(message,userId);
    }
  });
  document.querySelectorAll(`.${PROFILE_ACTIONS_CLASS}`).forEach(actions=>{
    if(actions.dataset.userId)updateProfileActions(actions,actions.dataset.userId);
  });
  renderUserLists();
}

async function saveUserState(userId,nextState) {
  const updatedUsers={...followedUsers};
  const normalizedState={
    following:nextState.following===true,
    nickname:typeof nextState.nickname==="string"?nextState.nickname.trim():"",
    updatedAt:new Date().toISOString()
  };
  if(!normalizedState.following&&!normalizedState.nickname){
    delete updatedUsers[userId];
  }else{
    updatedUsers[userId]=normalizedState;
  }
  await GM_setValue(STORAGE_KEY,leanUsers(updatedUsers));
  followedUsers=updatedUsers;
  syncUserName(userId);
  refreshUser(userId);
  renderUserLists();
}

async function toggleFollow(userId) {
  const state=getUserState(userId);
  try{
    await saveUserState(userId,{following:!state.following,nickname:state.nickname});
  }catch(error){
    console.error("フォロー情報を保存できませんでした。",error);
    window.alert("フォロー情報を保存できませんでした。拡張機能を再読み込みして、もう一度お試しください。");
  }
}

async function editNickname(userId,typingTubeName) {
  const state=getUserState(userId);
  const input=window.prompt([
    "このユーザーの新しい名前を入力してください。",
    "空欄でも可",
    "",
    `TypingTube上の名前: ${typingTubeName}`,
    `ユーザーID: ${userId}`
  ].join("\n"),state.nickname);

  if(input===null)return;
  const nickname=input.trim();
  if(Array.from(nickname).length>20){
    window.alert("独自の名前は20文字以内にしてください。");
    return;
  }
  try{
    await saveUserState(userId,{following:state.following,nickname});
  }catch(error){
    console.error("独自名を保存できませんでした。",error);
    window.alert("独自の名前を保存できませんでした。拡張機能を再読み込みしてください");
  }
}

async function toggleBlock(userId) {
  if(!/^\d+$/.test(String(userId)))return;
  const nextBlocked=!isUserBlocked(userId);
  const updatedBlocks={...blockedUsers};
  if(nextBlocked){
    updatedBlocks[userId]=true;
  }else{
    delete updatedBlocks[userId];
  }
  try{
    await GM_setValue(BLOCKED_STORAGE_KEY,updatedBlocks);
    blockedUsers=updatedBlocks;
    syncUserName(userId);
    refreshUser(userId);
    renderUserLists();
  }catch(error){
    console.error("ブロック情報を保存できませんでした。",error);
    window.alert("ブロック情報を保存できませんでした。拡張機能を再読み込みしてください");
  }
}

function decorateProfilePage() {
  const userId=getProfileUserId();
  const profileUsername=document.querySelector(profileTitle);
  if(!userId||!profileUsername)return;
  const visibleName=getProfileUserName(profileUsername);
  rememberName(userId,visibleName);
  if(!opt.followButton && !opt.nickButton && !opt.blockButton)return;

  let actions=profileUsername.querySelector(`.${PROFILE_ACTIONS_CLASS}`);
  if(actions&&actions.dataset.userId!==userId){
    actions.remove();
    actions=null;
  }

  if(!actions){
    const typingTubeName=getProfileUserName(profileUsername);
    actions=document.createElement("span");
    actions.className=PROFILE_ACTIONS_CLASS;
    actions.dataset.userId=userId;

    const followButton=document.createElement("button");
    followButton.type="button";
    followButton.className=FOLLOW_BUTTON_CLASS;
    followButton.addEventListener("click",()=>toggleFollow(userId));

    const nicknameButton=document.createElement("button");
    nicknameButton.type="button";
    nicknameButton.className=NICKNAME_BUTTON_CLASS;
    nicknameButton.addEventListener("click",()=>editNickname(userId,typingTubeName));

    const blockButton=document.createElement("button");
    blockButton.type="button";
    blockButton.className=BLOCK_BUTTON_CLASS;
    blockButton.addEventListener("click",()=>toggleBlock(userId));

    if(opt.followButton)actions.append(followButton);
    if(opt.nickButton)actions.append(nicknameButton);
    if(opt.blockButton)actions.append(blockButton);

    const ratingBadge=profileUsername.querySelector(".battle-rating-badge");
    if(ratingBadge){
      ratingBadge.insertAdjacentElement("afterend",actions);
    }else{
      profileUsername.append(actions);
    }
  }

  updateProfileActions(actions,userId);
}

function decorateMessage(message) {
  if(message instanceof Element)chatParts(message);
  if(!(message instanceof Element)||!message.matches(MESSAGE_SELECTOR))return;
  const userName=message.querySelector(USER_SELECTOR);
  const reportButton=message.querySelector(REPORT_SELECTOR);
  const userId=(reportButton?.dataset.reportedUserId || message.dataset.userId || userName?.dataset.userId || '').trim();
  if(!userName || !/^\d+$/.test(userId))return;
  if(userName.hasAttribute(PROCESSED_ATTRIBUTE) && userName.getAttribute(PROCESSED_ATTRIBUTE)!==userId){
    userName.removeAttribute(ORIGINAL_NAME_ATTRIBUTE);
  }
  // 独自名やフォローマークを付ける前、ブロックで隠す前にサイト上の表示名を取得する。
  rememberName(userId,getOriginalName(userName));
  if(!opt.kebab && !opt.color && !opt.star && !opt.nick && !opt.tooltip && !opt.block && !opt.lists)return;

  message.querySelectorAll(`.${OLD_FAVORITE_BUTTON_CLASS}, .${PROFILE_BUTTON_CLASS}, .${BLOCK_BUTTON_CLASS}`)
    .forEach(button=>button.remove());


  let trigger=message.querySelector('.tt-comment-kebab');

  if(opt.kebab && !trigger){
    trigger=makeMenuButton('⋮','tt-comment-kebab','このコメントのユーザーメニュー');
    trigger.setAttribute('data-turbo-temporary','');
    if(reportButton)reportButton.insertAdjacentElement('afterend',trigger);
    else message.append(trigger);

    trigger.addEventListener('click',event=>{
      event.preventDefault();
      event.stopPropagation();

      if(activeUserMenu?.trigger===trigger){
        closeUserMenu();
        return;
      }

      const id=trigger.dataset.userId;
      const popup=getCommentPopup();
      popup.dataset.userId=id;

      const profile=popup.querySelector('a');
      profile.href=`/user/${encodeURIComponent(id)}`;
      profile.setAttribute('aria-label',`${trigger.dataset.userName}のプロフィールを開く`);

      const block=popup.querySelector('button');
      block.textContent=isUserBlocked(id)?'ブロック解除':'ブロック';
      block.setAttribute('aria-pressed',String(isUserBlocked(id)));

      showUserMenu(trigger,popup);
    });
  }

  if(trigger)trigger.dataset.userId=userId;
  if(trigger)trigger.dataset.userName=getOriginalName(userName);

  if(userName.getAttribute(PROCESSED_ATTRIBUTE)!==userId){
    if(opt.color)userName.style.setProperty('--tt-user-hue',colorFromUserId(userId).toFixed(2));
    userName.setAttribute(PROCESSED_ATTRIBUTE,userId);
    if(opt.color)userName.setAttribute("data-tt-user-color-id",userId);
    getOriginalName(userName);
  }

  markUserOnline(userId);
  applyUserState(userName,userId);
  applyBlockState(message,userId);
}

function decorateMessagesInside(root) {
  if(!(root instanceof Element||root instanceof Document))return;
  if(root instanceof Element&&root.matches(MESSAGE_SELECTOR))decorateMessage(root);
  root.querySelectorAll(MESSAGE_SELECTOR).forEach(decorateMessage);
}

function getLiveEventId() {
  const match=location.pathname.match(/\/live_events\/(\d+)(?:\/|$)/);
  return match?match[1]:null;
}

function readReactionQuantity(input) {
  const quantity=Number(input.value);
  if(!Number.isInteger(quantity)||quantity<1||quantity>MAX_REACTION_QUANTITY){
    window.alert(`個数は1～${MAX_REACTION_QUANTITY}の整数で指定してください。`);
    input.focus();
    return null;
  }
  return quantity;
}

function setReactionStatus(controls,text,isError=false) {
  const status=controls.querySelector(`.${REACTION_STATUS_CLASS}`);
  if(!status)return;
  status.textContent=text;
  status.classList.toggle("is-error",isError);
}

function decorateReactionShop(shop) {
  if(!opt.bulk)return;
  if(!(shop instanceof Element)||shop.querySelector(`.${REACTION_CONTROLS_CLASS}`)||!shop.querySelector(REACTION_CARD_SELECTOR))return;

  const controls=document.createElement("div");
  controls.className=REACTION_CONTROLS_CLASS;

  const label=document.createElement("label");
  label.className="tt-reaction-quantity-label";
  label.textContent="まとめて購入 ";

  const input=document.createElement("input");
  input.type="number";
  input.className=REACTION_QUANTITY_CLASS;
  input.min="1";
  input.max=String(MAX_REACTION_QUANTITY);
  input.step="1";
  input.value="1";
  input.inputMode="numeric";
  input.setAttribute("aria-label","まとめて購入するリアクションの個数");
  input.title="1個の場合はTypingTube標準の通信方法を使用します";

  const unit=document.createElement("span");
  unit.textContent="個";

  const status=document.createElement("span");
  status.className=REACTION_STATUS_CLASS;
  status.setAttribute("role","status");
  status.setAttribute("aria-live","polite");

  label.append(input,unit);

  const hint=document.createElement("span");
  hint.textContent=`1～${MAX_REACTION_QUANTITY}個。個数を指定してアイテムをクリックして一括送信`;
  hint.style.cssText="font-size:0.75rem;color:inherit;opacity:.86;";

  controls.append(label,hint,status);
  shop.prepend(controls);
}

function decorateReactionShopsInside(root) {
  if(!(root instanceof Element||root instanceof Document))return;
  if(root instanceof Element){
    const shop=root.closest(REACTION_SHOP_SELECTOR);
    if(shop)decorateReactionShop(shop);
  }
  root.querySelectorAll(REACTION_SHOP_SELECTOR).forEach(decorateReactionShop);
}

function reactionController(card) {
  const id=card.getAttribute('data-action')?.includes('lv-show#pressSlot')?'lv-show':'live-event';
  const root=card.closest('[data-controller~="'+id+'"]');
  const app=(typeof unsafeWindow!=="undefined"?unsafeWindow:window).Stimulus;
  return root && app?.getControllerForElementAndIdentifier(root,id);
}

function checkPurchase(queue,slotId,quantity) {
  if(!queue || queue._disposed || typeof queue.press!=="function" ||
     typeof queue.displayRemaining!=="function" || !queue._slots?.get ||
     !queue._inflight || !queue._pending || !Array.isArray(queue._sent)){
    throw Error("公式の購入機能を確認できません。ページを再読み込みするか、サイトが更新されている可能性があります");
  }
  if(queue._inflight.size || queue._pending.size)throw Error("前の購入結果を待ってください。");
  const cost=queue._slots.get(slotId)?.cost;
  if(!Number.isSafeInteger(cost)||cost<0)throw Error("この商品の価格を確認できません。");
  const left=queue.displayRemaining(slotId);
  if(left!=null && left<quantity)throw Error("残りは"+left+"個です。個数を変更してください。");
  if(queue.displayWallet()+queue.displayBudget()<quantity*cost)throw Error("購入に使えるBeatが不足しています。");
  const at=queue.clock.now()+1000;
  for(const {ms,max} of queue.limits?.windows||[]){
    const used=queue._sent.reduce((sum,x)=>sum+(x.at>at-ms && x.at<=at?x.qty:0),0);
    if(used+quantity>max)throw Error("現在まとめて送れるのは"+Math.max(0,max-used)+"個までです。");
  }
  return cost;
}

function sendBulkReaction(card,controls,quantity) {
  const slotId=card.dataset.slotId;
  if(reactionRequestPending)return;
  let accepted=0;
  try{
    const c=reactionController(card), queue=c?._purchaseQueue;
    if(!c||c._eventEnded||String(c.eventIdValue)!==getLiveEventId()||!/^\d+$/.test(slotId))throw Error("イベントと商品を確認できません。");
    const cost=checkPurchase(queue,slotId,quantity);
    if(!window.confirm("このリアクションを"+quantity+"個送りますか？\n"+cost.toLocaleString()+" Beat × "+quantity+"個 ＝ "+(cost*quantity).toLocaleString()+" Beat"))return;
    if(!card.isConnected || card.disabled || reactionController(card)?._purchaseQueue!==queue ||
       checkPurchase(queue,slotId,quantity)!==cost)throw Error("商品情報が変わりました。再度確認してください。");
    reactionRequestPending=true;
    for(;accepted<quantity;accepted++){
      const result=queue.press(slotId);
      if(!result?.ok)throw Error(result?.message||"公式の購入機能が受付を停止しました。");
    }
    setReactionStatus(controls,accepted+"個を送信待ちに追加しました。");
    controls.classList.add("is-sending");
    const wait=()=>{
      if(!controls.isConnected || queue._disposed || c._purchaseQueue!==queue || !queue.unconfirmedQty(slotId)){
        controls.classList.remove("is-sending");
        reactionRequestPending=false;
        if(controls.isConnected)setReactionStatus(controls,"");
      }else setTimeout(wait,250);
    };
    setTimeout(wait,250);
  }catch(err){
    reactionRequestPending=false;
    const note=accepted?accepted+"個を受付済みです。":"";
    setReactionStatus(controls,note+(err.message||"購入状況を確認してください。"),true);
  }
}

function startReactionQuantityHandler() {
  document.addEventListener("click",event=>{
    const card=event.target.closest?.(REACTION_CARD_SELECTOR);
    if(!card||card.disabled)return;
    const shop=card.closest(REACTION_SHOP_SELECTOR);
    const controls=shop?.querySelector(`.${REACTION_CONTROLS_CLASS}`);
    const input=controls?.querySelector(`.${REACTION_QUANTITY_CLASS}`);
    if(!controls||!input)return;

    const quantity=readReactionQuantity(input);

    if(quantity===null){
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    if(reactionRequestPending){
      event.preventDefault();event.stopImmediatePropagation();return;
    }
    if(quantity===1)return;

    event.preventDefault();
    event.stopImmediatePropagation();
    void sendBulkReaction(card,controls,quantity);
  },true);
}

function getPrepurchaseQuantity(item) {
  const text=item.querySelector(".lh-prepurchase-item-qty")?.textContent||"";
  const match=text.match(/(\d+)/);
  return match?Number(match[1]):0;
}

function getPrepurchaseUnitCost(section,slotId) {
  const card=Array.from(section.querySelectorAll(".lh-reaction-card[data-slot-id][data-slot-cost]"))
    .find(candidate=>candidate.dataset.slotId===slotId);
  const cost=Number(card?.dataset.slotCost);
  return Number.isFinite(cost)&&cost>=0?cost:null;
}

function setPrepurchaseStatus(controls,text,isError=false) {
  const status=controls.querySelector(`.${PREPURCHASE_STATUS_CLASS}`);
  if(!status)return;
  status.textContent=text;
  status.classList.toggle("is-error",isError);
}

function readPrepurchaseAddQuantity(input) {
  const quantity=Number(input.value);
  if(!Number.isSafeInteger(quantity)||quantity<1){
    window.alert("追加数は自然数で指定してください。");
    input.focus();
    return null;
  }
  return quantity;
}

function syncPrepurchaseDisplay(section,responseData,slotId,previousQuantity,unitCost) {
  if(!responseData||!Array.isArray(responseData.prepurchases))return false;

  const activePurchases=responseData.prepurchases.filter(purchase=>purchase?.active!==false);
  const updated=activePurchases.find(purchase=>String(purchase.slot_id)===slotId);
  if(!updated||!Number.isSafeInteger(Number(updated.quantity)))return false;

  const plusButton=Array.from(section.querySelectorAll(".lh-prepurchase-plus[data-slot-id]"))
    .find(button=>button.dataset.slotId===slotId);

  const item=plusButton?.closest(PREPURCHASE_ITEM_SELECTOR);
  const newQuantity=Number(updated.quantity);

  if(item){
    item.dataset.quantity=String(newQuantity);
    const quantityDisplay=item.querySelector(".lh-prepurchase-item-qty");
    const costDisplay=item.querySelector(".lh-prepurchase-item-cost");
    const removeButton=item.querySelector(".lh-prepurchase-remove");

    if(quantityDisplay)quantityDisplay.textContent=`×${newQuantity}`;

    if(costDisplay&&Number.isFinite(Number(updated.beat_cost_total))){
      costDisplay.innerHTML=`<i class="bi bi-coin"></i> ${Number(updated.beat_cost_total)}`;
    }

    if(removeButton){
      removeButton.dataset.quantity=String(newQuantity);
      if(Number.isFinite(Number(updated.beat_cost_total))){
        removeButton.dataset.refund=String(Number(updated.beat_cost_total));
      }
    }
  }

  const mineCount=section.querySelector('[data-live-event-prepurchase-target="mineCount"]');
  if(mineCount)mineCount.textContent=`(${activePurchases.length})`;

  const addedQuantity=Math.max(0,newQuantity-previousQuantity);
  const balanceDisplay=section.querySelector('[data-live-event-prepurchase-target="balance"]');
  const currentBalance=Number(balanceDisplay?.textContent.replace(/[^0-9-]/g,""));

  if(balanceDisplay&&unitCost!==null&&Number.isFinite(currentBalance)){
    const nextBalance=Math.max(0,currentBalance-addedQuantity*unitCost);
    balanceDisplay.textContent=String(nextBalance);
    section.dataset.liveEventPrepurchaseBeatBalanceValue=String(nextBalance);
  }

  return true;
}

async function addPrepurchaseQuantity(item,controls,quantity) {
  if(prepurchaseRequestPending){
    setPrepurchaseStatus(controls,"※別の事前購入を送信中です",true);
    return;
  }

  const section=item.closest(PREPURCHASE_SECTION_SELECTOR);
  const plusButton=item.querySelector(".lh-prepurchase-plus[data-slot-id]");
  const modern=!!section?.hasAttribute('data-lv-prebuy-event-id-value');
  const eventId=(section?.dataset.lvPrebuyEventIdValue||section?.dataset.liveEventPrepurchaseEventIdValue)?.trim();
  const slotId=plusButton?.dataset.slotId?.trim();
  const csrfToken=document.querySelector('meta[name="csrf-token"]')?.content;

  if(!section||!eventId||!slotId){
    window.alert("イベントID、リアクションIDを取得できませんでした。");
    return;
  }

  if(!csrfToken){
    window.alert("送信用のCSRFトークンを取得できませんでした。");
    return;
  }

  const app=(typeof unsafeWindow==='undefined'?window:unsafeWindow).Stimulus;
  const id=modern?'lv-prebuy':'live-event-prepurchase';
  const native=app?.getControllerForElementAndIdentifier(section,id);
  const slot=(modern?native?._slots:native?.slotsValue)?.find(s=>String(s.id)===slotId);
  const available=()=>section.isConnected && plusButton?.isConnected && !plusButton.disabled &&
    !native?._disconnected && native?._isScheduled?.() && String(native.eventIdValue)===eventId &&
    eventId===getLiveEventId() && native._mineRow?.(slotId) && slot && native._slots?.includes(slot) &&
    typeof native._submit==='function' && typeof native._pendingAdds==='function' && typeof native._pendingSubs==='function' &&
    !native._chains?.size && Number.isFinite(native.beatBalanceValue);
  if(modern && !available()){
    setPrepurchaseStatus(controls,'事前購入を確認できません。前の操作の反映後に再度お試しください。',true);
    return;
  }
  if(native && (native._pendingAdds?.().size||native._pendingSubs?.().size)){
    setPrepurchaseStatus(controls,'前の変更が反映されてから追加してください。',true);return;
  }
  if(slot && typeof slot.remaining==='number' && quantity>slot.remaining){
    setPrepurchaseStatus(controls,'残りは'+slot.remaining+'個です。',true);return;
  }
  const previousQuantity=getPrepurchaseQuantity(item);
  const unitCost=slot?.unit_cost??slot?.beat_cost??getPrepurchaseUnitCost(section,slotId);
  if(unitCost==null || !Number.isSafeInteger(unitCost*quantity) || unitCost<0){
    setPrepurchaseStatus(controls,'金額を確認できません。',true);return;
  }
  if(native && unitCost*quantity>native.beatBalanceValue){
    setPrepurchaseStatus(controls,'Beat残高が不足しています。',true);return;
  }
  const costText=unitCost===null?"":`\n必要Beat: ${unitCost*quantity}`;
  const confirmed=window.confirm(
    `この事前リアクションを${quantity}個追加しますか？${costText}`+
    "\n\nまとめて購入リクエストは1回だけ送信されます"
  );

  if(!confirmed)return;

  prepurchaseRequestPending=true;
  controls.classList.add("is-sending");
  setPrepurchaseStatus(controls,`${quantity}個を追加中…`);

  if(modern){
    try{
      if(!available() || app.getControllerForElementAndIdentifier(section,id)!==native ||
         native._pendingAdds().size || native._pendingSubs().size || (slot.unit_cost??slot.beat_cost)!==unitCost ||
         unitCost*quantity>native.beatBalanceValue || (typeof slot.remaining==='number' && quantity>slot.remaining)){
        throw Error('商品情報が変わりました。再度確認してください。');
      }
      await native._submit(slotId,quantity,quantity*unitCost,'','POST',
        {slot_id:slotId,quantity,expected_unit_cost:unitCost},'事前リアクションを追加');
    }catch(error){
      setPrepurchaseStatus(controls,error.message||'購入状況を確認してください。',true);
    }finally{
      prepurchaseRequestPending=false;
      controls.classList.remove('is-sending');
    }
    return;
  }
  const endpoint='/api/live_events/'+encodeURIComponent(eventId)+'/prepurchases';

  try{
    const response=await fetch(endpoint,{
      method:"POST",
      credentials:"same-origin",
      headers:{
        Accept:"application/json",
        "Content-Type":"application/json",
        "X-CSRF-Token":csrfToken
      },
      body:JSON.stringify({slot_id:slotId,quantity})
    });

    let responseData=null;
    try{
      responseData=await response.json();
    }catch(_error){}

    if(!response.ok){
      const message=responseData?.error||responseData?.message||`${response.status} ${response.statusText}`;
      throw new Error(message);
    }

    try{
      if(native?._loadMine && native?._updateBalance){
        native._updateBalance(responseData?.beat_balance);
        await native._loadMine();
        native._showMessage?.(quantity+'個の事前購入を受け付けました。','success');
        if(controls.isConnected)setPrepurchaseStatus(controls,'受付済み。表示が変わらないときは再読み込みしてください。');
        return;
      }
      const refreshResponse=await fetch(endpoint,{
        method:"GET",credentials:"same-origin",headers:{Accept:"application/json"},cache:"no-store"
      });
      if(refreshResponse.ok)responseData=await refreshResponse.json();
    }catch{
      setPrepurchaseStatus(controls,'受付済みです。');return;
    }
    const synced=syncPrepurchaseDisplay(section,responseData,slotId,previousQuantity,unitCost);
    const actual=responseData?.prepurchases?.find(purchase=>String(purchase.slot_id)===slotId);
    const added=actual?Math.max(0,Number(actual.quantity)-previousQuantity):quantity;

    controls.querySelector(`.${PREPURCHASE_INPUT_CLASS}`).value="1";
    setPrepurchaseStatus(
      controls,
      synced?`${added}個追加しました。`:"追加しました。表示更新にはページを再読み込みしてください"
    );
  }catch(error){
    console.error("事前リアクションのまとめて追加に失敗しました。",error);
    setPrepurchaseStatus(controls,"追加に失敗しました。",true);
    window.alert(`事前リアクションを追加できませんでした。\n${error.message||error}`);
  }finally{
    prepurchaseRequestPending=false;
    controls.classList.remove("is-sending");
  }
}

function decoratePrepurchaseItem(item) {
  if(!opt.prebuy)return;
  if(!(item instanceof Element)||!item.closest(PREPURCHASE_SECTION_SELECTOR)||item.querySelector(`.${PREPURCHASE_CONTROLS_CLASS}`))return;
  const plusButton=item.querySelector(".lh-prepurchase-plus[data-slot-id]");
  const actions=item.querySelector(".lh-prepurchase-item-actions");
  if(!plusButton||!actions)return;

  const controls=document.createElement("span");
  controls.className=PREPURCHASE_CONTROLS_CLASS;

  const input=document.createElement("input");
  input.type="number";
  input.className=PREPURCHASE_INPUT_CLASS;
  input.min="1";
  input.step="1";
  input.value="1";
  input.inputMode="numeric";
  input.setAttribute("aria-label","追加する事前リアクションの個数");

  const addButton=document.createElement("button");
  addButton.type="button";
  addButton.className=PREPURCHASE_BUTTON_CLASS;
  addButton.textContent="追加";

  const status=document.createElement("span");
  status.className=PREPURCHASE_STATUS_CLASS;
  status.setAttribute("role","status");
  status.setAttribute("aria-live","polite");

  addButton.addEventListener("click",()=>{
    const quantity=readPrepurchaseAddQuantity(input);
    if(quantity!==null)void addPrepurchaseQuantity(item,controls,quantity);
  });

  controls.append(input,addButton,status);
  plusButton.insertAdjacentElement("afterend",controls);
}

function decoratePrepurchaseItemsInside(root) {
  if(!(root instanceof Element||root instanceof Document))return;
  if(root instanceof Element){const item=root.closest(PREPURCHASE_ITEM_SELECTOR);if(item)decoratePrepurchaseItem(item);}
  root.querySelectorAll(PREPURCHASE_ITEM_SELECTOR).forEach(decoratePrepurchaseItem);
}

function startObserver() {
  const observer=new MutationObserver(mutations=>{
    let profileHeaderAdded=false;
    let composerChanged=false;

    for(const mutation of mutations){
      if(
        mutation.target instanceof Element&&
        mutation.target.closest('.tt-composer-meatball, .tt-user-popup, #tt-cloud-id-search-v006')
      )continue;

      if(!composerChanged){
        const t=mutation.target;
        if(mutation.type==='attributes'){
          composerChanged=t.matches(CHAT_MENU_FIELDS+',.tt-textbox-menu-field') ||
            (['class','hidden','inert','aria-hidden','aria-expanded','style'].includes(mutation.attributeName) &&
            (t.matches('[data-action*="#toggleChat"],[data-bt-chat-target~="chatToggleBtn"]')||t.querySelector(CHAT_MENU_FIELDS)));
        }else{
          composerChanged=[...mutation.addedNodes,...mutation.removedNodes].some(n=>n.nodeType===1 &&
            (n.matches(CHAT_MENU_FIELDS+',.tt-composer-meatball')||n.querySelector(CHAT_MENU_FIELDS)));
        }
      }

      if(mutation.target instanceof Element){
        if(mutation.type==='attributes' && mutation.attributeName==='data-lv-prebuy-event-id-value')decoratePrepurchaseItemsInside(mutation.target);
        const shop=mutation.target.closest(REACTION_SHOP_SELECTOR);
        if(shop)decorateReactionShop(shop);

        if(
          mutation.type==="attributes"&&
          (mutation.attributeName==="data-live-event-target"||mutation.attributeName==="data-lv-show-target")
        ){
          decorateReactionShopsInside(mutation.target);
        }
      }

      for(const node of mutation.addedNodes){
        if(!(node instanceof Element))continue;
        if(node.matches('button[data-reported-user-id]') && node.parentElement?.matches(MESSAGE_SELECTOR))decorateMessage(node.parentElement);
        decorateMessagesInside(node);
        decorateReactionShopsInside(node);
        decoratePrepurchaseItemsInside(node);
        if(node.matches(profileTitle)||node.querySelector(profileTitle)){
          profileHeaderAdded=true;
        }
      }

      if(mutation.type==="attributes"&&mutation.attributeName==="data-reported-user-id"){
        const message=mutation.target.closest?.(MESSAGE_SELECTOR);
        if(message)decorateMessage(message);
      }
    }

    if(composerChanged)scheduleComposerMenus();
    if(profileHeaderAdded)decorateProfilePage();
  });

  observer.observe(document.documentElement,{
    childList:true,
    subtree:true,
    attributes:true,
    attributeFilter:[
      "data-reported-user-id",
      "data-live-event-target","data-lv-show-target","data-lv-prebuy-event-id-value",
      "aria-expanded",...chatOwners.map(id=>"data-"+id+"-target"),
      "data-lobby-chat-target",
      "data-room-chat-target",
      "data-battle-room-target",
      "data-battle-lobby-target",
      "data-battle-play-target",
      "data-action",
      "id",
      "name",
      "type",
      "disabled",
      "placeholder",
      "class",
      "style",
      "hidden",
      "readonly",
      "inert",
      "aria-hidden",
      "aria-label",
      "role"
    ]
  });
}

function normalizeStoredUsers(value) {
  if(!value||typeof value!=="object"||Array.isArray(value))return{};
  const normalized={};
  for(const[userId,state]of Object.entries(value)){
    if(!/^\d+$/.test(userId)||!state||typeof state!=="object")continue;
    const following=state.following===true;
    const nickname=typeof state.nickname==="string"?state.nickname.trim():"";
    if(following||nickname)normalized[userId]={following,nickname};
  }
  return normalized;
}

function migrateLegacyFavorites(legacyFavorites) {
  if(!legacyFavorites||typeof legacyFavorites!=="object"||Array.isArray(legacyFavorites))return{};
  const migrated={};
  for(const[userId,favorite]of Object.entries(legacyFavorites)){
    if(!/^\d+$/.test(userId)||!favorite||typeof favorite!=="object")continue;
    migrated[userId]={
      following:true,
      nickname:typeof favorite.nickname==="string"?favorite.nickname.trim():"",
      migratedAt:new Date().toISOString()
    };
  }
  return migrated;
}

function normalizeBlockedUsers(value) {
  if(!value||typeof value!=="object"||Array.isArray(value))return{};
  const normalized={};
  for(const[userId,blocked]of Object.entries(value)){
    if(/^\d+$/.test(userId)&&blocked===true)normalized[userId]=true;
  }
  return normalized;
}

async function initialize() {
  hideChatReactions=GM_getValue(HIDE_CHAT_REACTIONS_KEY,false)===true;
  applyChatReactionVisibility();

  try{
    const current=GM_getValue(STORAGE_KEY,null);
    const blocked=GM_getValue(BLOCKED_STORAGE_KEY,{});
    const legacy=GM_getValue(LEGACY_STORAGE_KEY,null);
    const users=current??legacy;
    blockedUsers=normalizeBlockedUsers(blocked);
    followedUsers=current===null?migrateLegacyFavorites(legacy):normalizeStoredUsers(current);
    if(users && typeof users==='object' && !Array.isArray(users) && Object.keys(users).every(k=>/^\d+$/.test(k) && users[k] && typeof users[k]==='object')){
      const lean=leanUsers(followedUsers);
      if(JSON.stringify(current)!==JSON.stringify(lean))GM_setValue(STORAGE_KEY,lean);
      if(legacy && typeof legacy==='object' && !Array.isArray(legacy) && Object.keys(legacy).length && Object.keys(legacy).every(k=>lean[k]))GM_setValue(LEGACY_STORAGE_KEY,{});
    }
    readSavedNames(GM_getValue(USER_NAMES_STORAGE_KEY,{}));
    for(const id of new Set([...Object.keys(followedUsers),...Object.keys(blockedUsers)])){
      if(tracksName(id) && !knownUserNames.has(id))rememberName(id,users?.[id]);
    }
  }catch(error){
    console.error("フォロー情報を読み込めませんでした。",error);
  }

  createUserListsToolbar();
  if(opt.kebab || opt.lists)startUserMenuEvents();

  if(opt.lists && opt.online)window.setInterval(()=>{
    if(userListsPanel&&!userListsPanel.hidden)renderUserLists();
  },30*1000);

  decorateMessagesInside(document);
  decorateProfilePage();
  decorateReactionShopsInside(document);
  decoratePrepurchaseItemsInside(document);
  if(opt.bulk)startReactionQuantityHandler();
  startObserver();

  document.addEventListener("turbo:before-cache",()=>{
    closeUserMenu();
    document.querySelectorAll('.tt-user-profile-actions,.tt-comment-kebab,.tt-composer-meatball,.tt-user-popup').forEach(n=>n.remove());
  });
  document.addEventListener("turbo:load",()=>{
    closeUserMenu();
    createUserListsToolbar();
    decorateMessagesInside(document);
    decorateProfilePage();
    decorateReactionShopsInside(document);
    decoratePrepurchaseItemsInside(document);
  });

  GM_addValueChangeListener(HIDE_CHAT_REACTIONS_KEY,(_key,_oldValue,newValue)=>{
    hideChatReactions=newValue===true;
    applyChatReactionVisibility();
  });

  GM_addValueChangeListener(USER_NAMES_STORAGE_KEY,(_key,_oldValue,names,remote)=>{
    if(!remote)return;
    readSavedNames(names);
    if(userListsPanel&&!userListsPanel.hidden)renderUserLists();
  });
  GM_addValueChangeListener(STORAGE_KEY,(_key,_oldValue,newValue)=>{
    followedUsers=normalizeStoredUsers(newValue);
    for(const id of Object.keys(followedUsers))if(tracksName(id))syncUserName(id);
    refreshAllUsers();
  });

  GM_addValueChangeListener(BLOCKED_STORAGE_KEY,(_key,_oldValue,newValue)=>{
    blockedUsers=normalizeBlockedUsers(newValue);
    for(const id of Object.keys(blockedUsers))syncUserName(id);
    refreshAllUsers();
  });

}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});
else initialize();
})();

GM_addStyle(`
[role=log] > .room-chat-msg:has(> .tt-comment-kebab),#scene-lobby [role=log]:not(.tt-lobby-log) > .lobby-chat-msg:has(> .tt-comment-kebab){position:relative;padding-inline-end:3.2rem!important}
[role=log] > [data-tt-blocked]{display:none!important}
#profile-content > header h1:has(.tt-user-profile-actions){display:flex;align-items:center;flex-wrap:wrap;gap:.45rem}
.tt-comment-kebab, .tt-composer-meatball {
  box-sizing: border-box !important; display: inline-flex !important;
  flex: 0 0 32px !important; width: 32px !important; height: 32px !important;
  align-items: center; justify-content: center; padding: 0 !important;
  border: 1px solid #9ba5af !important; border-radius: 4px !important;
  background: #fff !important; color: #263544 !important;
  font: 700 22px/1 sans-serif !important; cursor: pointer;
  vertical-align: middle; margin: 0 3px; touch-action: manipulation;
}
.tt-comment-kebab { flex-basis: 24px !important; width: 24px !important; height: 26px !important; }
.tt-comment-kebab:hover, .tt-composer-meatball:hover { background: #edf3fa !important; }
.tt-comment-kebab:focus-visible, .tt-composer-meatball:focus-visible, .tt-menu-item:focus-visible {
  outline: 2px solid #1976d2 !important; outline-offset: 2px;
}
.tt-textbox-menu-field[data-tt-textbox-menu] {
  box-sizing: border-box !important;
  padding-right: calc(var(--tt-textbox-original-padding, 0px) + 38px) !important;
}
.tt-composer-meatball {
  position: fixed !important; z-index: 2147483099 !important;
  flex: none !important; margin: 0 !important;
  width: var(--tt-textbox-menu-size, 32px) !important;
  height: var(--tt-textbox-menu-size, 32px) !important;
}
.tt-composer-meatball[hidden] { display: none !important; }
.tt-user-popup {
  position: fixed !important; right: auto !important; bottom: auto !important;
  z-index: 2147483100 !important; width: min(220px, calc(100vw - 16px));
  box-sizing: border-box; padding: 5px; margin: 0; overflow: auto;
  border: 1px solid #b6c2ce; border-radius: 7px; background: #fff; color: #22313f;
  box-shadow: 0 5px 20px #0003; font: 13px/1.5 sans-serif;
}
.tt-user-popup[hidden] { display: none !important; }
.tt-user-popup .tt-menu-item {
  box-sizing: border-box !important; display: flex !important; width: 100% !important;
  min-height: 38px !important; height: 38px !important; align-items: center !important;
  justify-content: flex-start !important; padding: 8px 12px !important; margin: 0 !important;
  border: 0 !important; border-radius: 4px !important; background: #fff !important;
  color: #22313f !important; font: 13px/1.5 sans-serif !important;
  text-decoration: none !important; text-align: left !important; cursor: pointer;
}
.tt-user-popup .tt-menu-item:hover { background: #edf3fa !important; }
.tt-user-list-panel.tt-user-popup { width: min(380px, calc(100vw - 16px)); padding: 12px; user-select: text; }
.tt-user-list-panel .tt-user-list-title {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  cursor: default !important; touch-action: auto !important;
}
.tt-list-tabs { display: flex; gap: 6px; margin-bottom: 8px; }
`);

(() => {
  'use strict';
  const INSTALLED = 'data-tt-bp-installed';
  if (window.top !== window || document.documentElement.hasAttribute(INSTALLED)) return;
  document.documentElement.setAttribute(INSTALLED, '');

  const SOLO = soloGames;
  const GAMES = [...battleGames,...SOLO];
  const gameRoot = game => `[data-controller~="${game}"]`;
  const target = (name, game) => `[data-${game}-target~="${name}"]`;
  const ROOT = GAMES.map(gameRoot).join(', ');
  const SOLO_ROOT = SOLO.map(gameRoot).join(', ');
  const SURFACE = [...battleGames.flatMap(game=>['typingArea','videoArea'].map(k=>target(k,game))), ...SOLO.flatMap(game => ['typingArea', 'playArea'].map(name => target(name, game)))].join(', ');
  const NATIVE_GUIDE = GAMES.flatMap(game => ['typingMain', 'typingSub', 'typedSub', 'untypedSub'].map(name => target(name, game))).join(', ');
  const INTERACTIVE = 'button, a[href], input, textarea, select, label, summary, [role="button"], [contenteditable]:not([contenteditable="false"]), .settings-overlay';
  const FOCUS = 'data-tt-bp-focused';
  const KANA_VIEW = 'data-tt-bp-kana-view';
  const modeName = mode => mode === 'kana' ? 'かな入力' : 'ローマ字';
  const savedSoloModes = new WeakMap();
  let active = null;
  let timer = null;

  GM_addStyle(`
    ${opt.focusRing?`
    [data-tt-bp-focused] { outline: 2px solid var(--accent-color, #d78e56); outline-offset: -2px; user-select: none; }
    `:''}
    ${opt.cursor?`
    [data-tt-bp-focused], [data-tt-bp-focused] * { cursor: none !important; }
    [data-tt-bp-focused] :is(button, a[href], [role="button"]), [data-tt-bp-focused] :is(button, a[href], [role="button"]) * { cursor: pointer !important; }
    [data-tt-bp-focused] :is(input, textarea, select) { cursor: auto !important; }
    `:''}
    .tt-bp-focus-note { display: table; margin: .3rem .15rem 0 auto; padding: .15rem .5rem; border: 1px solid color-mix(in srgb, currentColor 25%, transparent); border-radius: .5rem; background: color-mix(in srgb, currentColor 6%, transparent); font-size: .75rem; pointer-events: none; }
    [data-tt-bp-kana-view] :is(${NATIVE_GUIDE}, .typing-sub) { display: none !important; }
    .tt-bp-kana-line { font-size: clamp(1.1rem, 3vw, 1.85rem); line-height: 1.65; min-block-size: 1.65em; white-space: pre-wrap; overflow-wrap: anywhere; }
    .tt-bp-kana-line .tt-bp-kana-done { color: var(--text-muted, currentColor); opacity: .64; }
    .tt-bp-kana-line .tt-bp-kana-current:not(:empty) { color: #211508; background: #f1af74; box-decoration-break: clone; border-radius: .2em; outline: 1px solid #f1af74; font-weight: 700; }
  `);

  function controllerFor(root, game) {
    try {
      const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      return (page.Stimulus || window.Stimulus)?.getControllerForElementAndIdentifier(root, game);
    } catch { return null; }
  }

  function playAreaFor(root, game) {
    const typing = root.querySelector(target('typingArea', game));
    if (isBattle(game) || typing?.querySelector(target('typingMain', game))) return typing;
    return root.querySelector(target('playArea', game)) || typing;
  }

  function soloPractice(controller) {
    const mode = controller?.inputMode;
    return controller?.practiceMode === true && controller.replayModeValue !== true && controller.stateValue === 'playing' &&
      controller._playbackStarted === true && (controller.lyricsLanguageValue || 'ja') === 'ja' &&
      typeof mode?.kanaMode === 'boolean' && ['kana', 'roma'].includes(mode.display) && mode.keyboard !== 'mac' && !mode.inputMethod &&
      Array.isArray(controller.lyricsData?.typingArray) && Array.isArray(controller.nextChar) &&
      typeof controller._applyPatternOptimisation === 'function' && typeof controller._updateTypingDisplay === 'function';
  }

  function playable(root, area, controller, game) {
    if (!area?.isConnected || area.closest('[hidden], .is-hidden') || !area.getClientRects().length ||
        root.querySelector('.settings-overlay:not(.is-hidden):not([hidden]),[data-tp-set-target~="overlay"]:not(.is-hidden):not([hidden]):not([aria-hidden="true"]), [data-typing--settings-target~="overlay"]:not(.is-hidden):not([hidden])')) return false;
    if (!isBattle(game)) return soloPractice(controller);
    const mode = controller?.typingPlayModeValue;
    return (mode === 'roma' || mode === 'kana') && (controller.gameState === 'playing' || controller.gameState === 'countdown') &&
      ((!controller.isSpectatorValue && !controller.isWaitingPlayerValue) || controller.isPracticeModeValue === true);
  }

  function practiceSwitchable(controller) {
    return controller.gameState === 'playing' && controller.isSpectatorValue === true && controller.isPracticeModeValue === true &&
      controller.gameModeValue !== 'line' &&
      !controller._practiceInitializing && !controller._pendingPracticeStart && controller.lyricsLanguageValue === 'ja' &&
      !!controller.lyricsData && Array.isArray(controller.nextChar) && !!controller._inputSettings &&
      typeof controller._applyInputSettings === 'function' && typeof controller._applyPatternOptimisation === 'function' &&
      typeof controller._updateTypingDisplay === 'function';
  }

  function allowsGuide(controller) {
    return controller.gameState === 'playing' && controller.typingPlayModeValue === 'roma' && controller.lyricsLanguageValue === 'ja' &&
      !controller.isSpectatorValue && !controller.isPracticeModeValue && !controller.isWaitingPlayerValue &&
      Array.isArray(controller.typingKanaLine) && Array.isArray(controller.nextChar);
  }

  function updateGuide(state) {
    if (!state.guide) return;
    const { controller, game } = state;
    const kana = controller.typingKanaLine;
    const index = controller.currentCharIndex;
    const next = controller.nextChar;
    const values = ['', '', ''];
    if (Array.isArray(kana) && Number.isInteger(index) && index >= 0 && index <= kana.length && Array.isArray(next)) {
      values[0] = kana.slice(0, index).join('');
      if (next.length && index < kana.length) {
        const group = typeof kana[index] === 'string' ? kana[index] : '';
        const inKana = isBattle(game) ? controller.typingPlayModeValue === 'kana' : controller.inputMode?.kanaMode;
        const remainder = inKana && typeof next[0] === 'string' &&
          group.endsWith(next[0]) ? next[0] : group;
        values[0] += group.slice(0, group.length - remainder.length);
        values[1] = remainder;
        values[2] = kana.slice(index + 1).join('');
      }
    }
    for (const [i, span] of state.guide.parts.entries()) {
      if (span.textContent !== values[i]) span.textContent = values[i];
    }
  }

  function hideGuide(state) {
    if (!state.guide) return;
    state.guide.observer.disconnect();
    state.guide.box.remove();
    state.guide = null;
    state.area.removeAttribute(KANA_VIEW);
  }

  function showGuide(state) {
    if (state.guide) return true;
    const main = state.area.querySelector(target('typingMain', state.game));
    if (!main) return false;
    const box = document.createElement('div');
    box.className = 'tt-bp-kana-line';
    box.setAttribute('lang', 'ja');
    box.setAttribute('aria-label', 'かな表示');
    const parts = ['done', 'current', 'next'].map(type => {
      const span = document.createElement('span');
      span.className = `tt-bp-kana-${type}`;
      if (type === 'current') span.setAttribute('aria-current', 'true');
      return span;
    });
    box.append(...parts);
    main.before(box);
    const observer = new MutationObserver(() => updateGuide(state));
    observer.observe(main, { childList: true, subtree: true, characterData: true });
    state.guide = { box, parts, observer };
    updateGuide(state);
    state.area.setAttribute(KANA_VIEW, '');
    return true;
  }

  function switchPractice(controller, requested) {
    if (!practiceSwitchable(controller)) return false;
    const kana = requested === 'kana';
    const index = controller.currentCharIndex;
    if (!Number.isInteger(index) || index < 0) return false;
    const prior = { mode: controller.typingPlayModeValue, settings: controller._inputSettings,
      next: controller.nextChar, romanText: controller.alreadyInputRoma };
    let row = [];
    if (prior.next.length) {
      row = kana ? controller.typingKanaLine : controller.lyricsData?.typingArray?.[controller.count - 1];
      if (!Array.isArray(row) || index >= row.length || !row.every(chunk => kana ? typeof chunk === 'string' : Array.isArray(chunk))) return false;
    }
    try {
      controller.typingPlayModeValue = requested;
      controller._inputSettings = { ...prior.settings, kanaMode: kana, keyboard: 'normal' };
      controller._applyInputSettings(controller.settingsController?.getSettings() || {});
      const next = kana ? row : controller._applyPatternOptimisation(row.map(chunk => chunk.slice()));
      controller.nextChar = next.slice(index);
      if (prior.next.length && Array.isArray(controller.typingRomaLine)) {
        controller.alreadyInputRoma = controller.typingRomaLine.slice(0, index).join('');
      }
      controller._updateTypingDisplay();
      return true;
    } catch {
      controller.typingPlayModeValue = prior.mode;
      controller._inputSettings = prior.settings;
      controller.nextChar = prior.next;
      controller.alreadyInputRoma = prior.romanText;
      return false;
    }
  }

  function switchSolo(controller, toKana) {
    if (!soloPractice(controller)) return false;
    const index = controller.currentCharIndex;
    if (!Number.isInteger(index) || index < 0) return false;
    const before = controller.inputMode;
    const beforeNext = controller.nextChar;
    const beforeRoma = controller.alreadyInputRoma;
    const saved = savedSoloModes.get(controller);
    const mode = toKana ? { display: 'kana', kanaMode: true, keyboard: 'normal' } :
      saved?.kana === before ? { ...saved.roma } : { display: 'kana', kanaMode: false };
    const row = beforeNext.length ? (toKana ? controller.typingKanaLine : controller.lyricsData.typingArray[controller.count - 1]) : [];
    if (!Array.isArray(row) || (beforeNext.length && index >= row.length) ||
        !row.every(chunk => toKana ? typeof chunk === 'string' : Array.isArray(chunk) && chunk.every(x => typeof x === 'string'))) return false;
    try {
      controller.inputMode = mode;
      const next = toKana ? row : controller._applyPatternOptimisation(row.map(chunk => chunk.slice()));
      controller.nextChar = next.slice(index);
      if (beforeNext.length && Array.isArray(controller.typingRomaLine)) {
        controller.alreadyInputRoma = controller.typingRomaLine.slice(0, index).join('');
      }
      controller._updateTypingDisplay();
      if (toKana) savedSoloModes.set(controller, { kana: mode, roma: { ...before } });
      else savedSoloModes.delete(controller);
      return true;
    } catch {
      controller.inputMode = before;
      controller.nextChar = beforeNext;
      controller.alreadyInputRoma = beforeRoma;
      return false;
    }
  }

  function release() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    if (!active) return;
    const { area, note, extraTabIndex } = active;
    hideGuide(active);
    active = null;
    area.removeAttribute(FOCUS);
    note.remove();
    if (extraTabIndex && area.getAttribute('tabindex') === '-1') area.removeAttribute('tabindex');
    if (document.activeElement === area) area.blur();
  }

  function tick() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    const state = active;
    if (!state) return;
    const { root, area, controller, note, game } = state;
    if (document.activeElement !== area || !playable(root, area, controller, game)) { release(); return; }
    if (state.guide && !state.guide.box.isConnected) hideGuide(state);
    updateGuide(state);
    const solo = !isBattle(game);
    const practice = solo || practiceSwitchable(controller);
    const localScore = practice ? controller.scoreController?.getStatus?.()?.score : null;
    const score = Number.isFinite(localScore) ? ` · 練習スコア ${Math.round(localScore).toLocaleString('ja-JP')}` : '';
    const inputLabel = solo ? (controller.inputMode.kanaMode ? 'かな入力' :
      `${controller.inputMode.display === 'roma' ? 'ローマ字表示' : 'かな表示'}のローマ字入力`) : modeName(controller.typingPlayModeValue);
    const allowTab=solo?opt.soloTab:practice?opt.practiceTab:opt.battleTab;
    const label = state.notice || (allowTab && practice ? `${inputLabel} · Tab：入力切替${score}` :
      allowTab && allowsGuide(controller) ? (state.guide ? 'かな表示入力中　Tab:元に戻す' : 'ローマ字入力中　Tab:かな入力') :
      `${inputLabel} · フォーカス中`);
    if (note.textContent !== label) note.textContent = label;
    timer = setTimeout(tick, 100);
  }

  function activate(root, area, controller, game) {
    if (!playable(root, area, controller, game)) return null;
    if (active?.area === area) return active;
    release();
    const extraTabIndex = !area.hasAttribute('tabindex');
    if (extraTabIndex) area.setAttribute('tabindex', '-1');
    area.focus({ preventScroll: true });
    if (document.activeElement !== area) {
      if (extraTabIndex) area.removeAttribute('tabindex');
      return null;
    }
    const note = document.createElement('span');
    note.className = 'tt-bp-focus-note';
    note.setAttribute('role', 'status');
    if(opt.focusNote)area.append(note);
    area.setAttribute(FOCUS, '');
    active = { root, area, controller, game, note, extraTabIndex, guide: null, notice: '' };
    if (opt.soloTab && !isBattle(game) && controller.inputMode.kanaMode) showGuide(active);
    tick();
    return active;
  }

  function focusSoloOnTab() {
    if(!opt.soloTab)return null;
    const current = document.activeElement;
    const root = current?.closest(SOLO_ROOT) || document.querySelector(SOLO_ROOT);
    if (!root) return null;
    if (current && current !== document.body && current !== document.documentElement && !current.closest('[hidden], .is-hidden') &&
        (!root.contains(current) || current.closest(INTERACTIVE))) return null;
    const game = SOLO.find(id => root.matches(gameRoot(id)));
    return game ? activate(root, playAreaFor(root, game), controllerFor(root, game), game) : null;
  }

  document.addEventListener('click', event => {
    if(!opt.focus || activeDialog)return;
    const node = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (active && (!active.area.contains(node) || node?.closest(INTERACTIVE))) release();
    if (!node || event.button !== 0 || node.closest(INTERACTIVE)) return;
    const root = node.closest(SURFACE)?.closest(ROOT);
    if (!root) return;
    const game = GAMES.find(id => root.matches(gameRoot(id)));
    if (game) activate(root, playAreaFor(root, game), controllerFor(root, game), game);
  }, true);

  document.addEventListener('keydown', event => {
    if(activeDialog)return;
    if (event.key === 'Escape') { if (active) release(); return; }
    if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
        event.keyCode === 229) return;
    const state = active || (!event.repeat ? focusSoloOnTab() : null);
    if (!state || document.activeElement !== state.area || !playable(state.root, state.area, state.controller, state.game)) return;
    const { controller, game } = state;
    const practice = !isBattle(game) || practiceSwitchable(controller);
    if(!isBattle(game) ? !opt.soloTab : practice ? !opt.practiceTab : !opt.battleTab)return;
    if (!practice && !allowsGuide(controller)) return;
    event.preventDefault();
    if (event.repeat) return;
    state.notice = '';
    if (!isBattle(game)) {
      const toKana = !controller.inputMode.kanaMode;
      if (!switchSolo(controller, toKana)) state.notice = 'この行では入力方式を切り替えられません';
      else if (toKana) showGuide(state);
      else hideGuide(state);
    } else if (practice) {
      const requested = controller.typingPlayModeValue === 'kana' ? 'roma' : 'kana';
      if (!switchPractice(controller, requested)) state.notice = 'この行では入力方式を切り替えられません';
      else if (requested === 'kana') showGuide(state);
      else hideGuide(state);
    } else if (state.guide) hideGuide(state);
    else if (!showGuide(state)) state.notice = 'かな表示を利用できません';
    tick();
  }, true);
  document.addEventListener('focusin', event => { if (active && event.target !== active.area) release(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
  for (const event of ['turbo:before-visit', 'turbo:before-cache']) document.addEventListener(event, release);
  for (const event of ['blur', 'pagehide']) window.addEventListener(event, release);
})();
});

(() => {
  'use strict';
  if(!opt.lobby && !opt.songPresets && !opt.wordPresets)return;
  if(window.top!==window || document.__ttLobbyTools)return;
  document.__ttLobbyTools=true;
  const legacyLobby={'bt-lobby':'battle-lobby','v-lobby':'vocabulary-battle-lobby'};
  const modes=[...Object.keys(legacyLobby),...Object.values(legacyLobby)];
  const roots=modes.map(id=>'[data-controller~="'+id+'"]').join(',');
  const tabs=modes.map(id=>'[data-'+id+'-target]').join(',');
  const instances=new Map();
  const css=`
    .main:has(.tt-lobby-columns.tt-lobby-open){
      padding-inline:8px!important;padding-top:calc(var(--topbar-height,56px) + 8px)!important
    }
    .tt-lobby-columns{box-sizing:border-box;display:block;min-width:0;grid-column:1/-1}
    .tt-lobby-columns.tt-lobby-open{
      display:grid;grid-template-columns:clamp(min(320px,47%),${opt.lobbyWidth}%,680px) minmax(0,1fr);
      gap:10px;align-items:start;width:100%;max-width:none
    }
    .tt-lobby-left,.tt-lobby-side{min-width:0;box-sizing:border-box;width:100%}
    .tt-lobby-columns:not(.tt-lobby-open)>.tt-lobby-side{display:none}
    .tt-lobby-open>.tt-lobby-left :is(.pub-breadcrumb,.scene-switcher,.scene.active,.lobby-page-header,.lobby-content,.room-grid){
      box-sizing:border-box;width:100%!important;min-width:0;max-width:none!important;
      margin-inline:0!important;padding-inline:0!important
    }
    .tt-lobby-open>.tt-lobby-left .pub-breadcrumb{padding-top:4px;margin-bottom:4px;flex-wrap:wrap}
    .tt-lobby-open>.tt-lobby-left .scene-switcher{padding-block:6px}
    .tt-lobby-open>.tt-lobby-left .lobby-page-header{padding-block:8px 4px}
    .tt-lobby-open>.tt-lobby-left .lobby-page-subtitle{margin-block:4px}
    .tt-lobby-open>.tt-lobby-left :is(.scene-tabs,.lobby-filter-group,.lobby-filter-bar,.room-card-actions){flex-wrap:wrap;min-width:0}
    .tt-lobby-open>.tt-lobby-left .lobby-filter-bar{gap:8px;margin-bottom:10px}
    .tt-lobby-open>.tt-lobby-left :is([data-battle-lobby-target~="roomGrid"],[data-vocabulary-battle-lobby-target~="roomGrid"]){
      grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));gap:10px
    }
    .tt-lobby-open>.tt-lobby-left .room-card{min-width:0;overflow-wrap:anywhere}
    .tt-lobby-side{position:sticky;top:var(--tt-lobby-top,64px);display:flex;flex-direction:column;align-self:start;max-width:100%}
    .tt-lobby-side.tt-expanded{height:max(min(220px,50dvh),calc(100dvh - var(--tt-lobby-inset,72px)))}
    .tt-lobby-side .lobby-chat-section{margin:0!important}
    .tt-lobby-side .tt-lobby-flex,.tt-lobby-side.tt-expanded .tt-lobby-log{
      min-width:0!important;width:100%!important;max-width:none!important;box-sizing:border-box;
      min-height:0!important;max-height:none!important;height:auto!important;flex:1 1 0!important
    }
    .tt-lobby-side .tt-lobby-flex{display:flex!important;flex-direction:column!important;margin-block:0!important}
    .tt-lobby-side.tt-expanded .tt-lobby-log{
      overflow-y:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable;overflow-wrap:anywhere;
      padding:4px clamp(6px,.7vw,12px);container-type:inline-size
    }
    .tt-lobby-side :is(.lobby-chat-toggle,.lobby-chat-input-row){flex-shrink:0;min-width:0}
    .tt-lobby-side .lobby-chat-input{min-width:0}
    .tt-lobby-jump{position:absolute;bottom:58px;right:14px;font:inherit;font-size:.82rem;padding:.3rem .8rem;border-radius:18px;color:#24170c;background:#ffa255;border:1px solid #f89a42;box-shadow:0 2px 8px #1115;cursor:pointer;z-index:5}
    .tt-lobby-jump[hidden]{display:none!important}
    @media (max-width:660px){
      .tt-lobby-columns.tt-lobby-open{grid-template-columns:minmax(0,1fr)}
      .tt-lobby-side{position:relative;top:auto}
      .tt-lobby-side.tt-expanded{height:calc(100dvh - var(--tt-lobby-bars,72px))}
    }
    ${opt.chatGrid?`
    .tt-lobby-log>.lobby-chat-msg:has(>.lobby-chat-msg-user):has(>.lobby-chat-msg-text){
      display:grid;grid-template-columns:fit-content(26%) minmax(0,1fr) max-content var(--tt-flag,0px) var(--tt-more,0px) var(--tt-react,0px);
      align-items:start;margin:0;padding:3px 0;line-height:1.5;font-size:${opt.chatSize}px;
      border-bottom:1px solid color-mix(in srgb,currentColor 9%,transparent)
    }
    .tt-lobby-log>.lobby-chat-msg:has(>.chat-report-btn){--tt-flag:24px}
    .tt-lobby-log>.lobby-chat-msg:has(>.tt-comment-kebab){--tt-more:24px}
    .tt-lobby-log>.lobby-chat-msg:has(>.lobby-chat-msg-react-btn){--tt-react:24px}
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-user{
      grid-area:1/1;display:block;min-width:0;max-width:100%;margin:0;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;align-self:start;line-height:1.4
    }
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-user[data-tt-user-color-id]{padding:0 5px}
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-text{
      grid-area:1/2;min-width:0;margin:0;padding:0 4px;white-space:pre-wrap;overflow-wrap:anywhere;
      word-break:normal;line-height:1.55;font-size:inherit
    }
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-time{
      grid-area:1/3;margin:0 4px;white-space:nowrap;font-size:.75rem;line-height:24px;font-variant-numeric:tabular-nums
    }
    .tt-lobby-log .lobby-chat-msg>:is(.chat-report-btn,.tt-comment-kebab,.lobby-chat-msg-react-btn){
      position:static!important;align-self:start;justify-self:center;box-sizing:border-box;
      width:22px!important;height:23px!important;margin:0!important;padding:0!important;line-height:1
    }
    .tt-lobby-log .lobby-chat-msg>.chat-report-btn{grid-area:1/4}
    .tt-lobby-log .lobby-chat-msg>.tt-comment-kebab{grid-area:1/5;font-size:18px!important}
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-react-btn{grid-area:1/6}
    .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-reactions{grid-area:2/2/3/-1;min-width:0;flex-wrap:wrap}
    @container (max-width:430px){
      .tt-lobby-log>.lobby-chat-msg:has(>.lobby-chat-msg-user):has(>.lobby-chat-msg-text){font-size:${opt.chatSize-1}px}
      .tt-lobby-log .lobby-chat-msg>.lobby-chat-msg-time{margin:0 2px;font-size:.6875rem}
    }
    `:''}
    #scene-lobby:has(.tt-lobby-native)>header{max-width:none;padding:8px 4px}
    #scene-lobby>.tt-lobby-native.tt-lobby-open{
      display:grid;max-width:none;width:100%;margin:0;padding:0 0 12px;box-sizing:border-box;
      grid-template-rows:repeat(5,max-content) minmax(0,1fr);align-content:start;row-gap:0
    }
    #scene-lobby>.tt-lobby-native>:not(.tt-lobby-side){grid-column:1;min-width:0;max-width:100%;overflow-wrap:anywhere}
    #scene-lobby>.tt-lobby-native>.tt-lobby-side{grid-column:2;grid-row:1/7;margin:0}
    #scene-lobby .tt-lobby-native search,#scene-lobby .tt-lobby-native search [role=group],#scene-lobby .tt-lobby-native article footer{flex-wrap:wrap;gap:.4rem;min-width:0}
    #scene-lobby .tt-lobby-native search+div+div{grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));gap:10px}
    #scene-lobby .tt-lobby-side.tt-expanded>.tt-lobby-flex{display:flex!important;flex-direction:column;min-height:0}
    #scene-lobby .tt-lobby-side .tt-lobby-log+div{flex-shrink:0;min-width:0}
    #scene-lobby .tt-lobby-side .tt-lobby-log+div>input{min-width:0}
    #scene-lobby .tt-lobby-side .tt-lobby-jump:not([hidden]){display:block;width:auto;padding:.35rem 1rem;border-radius:20px;color:#251608;background:#ffa255}
    #scene-lobby .tt-lobby-jump::before,#scene-lobby .tt-lobby-jump::after{content:none}
    #scene-lobby .tt-lobby-side .tt-lobby-log{padding:4px clamp(6px,.7vw,12px)}
    ${opt.chatGrid?`
    #scene-lobby .tt-lobby-log>.lobby-chat-msg:has(>.lobby-chat-msg-text){
      font-size:${opt.chatSize}px;line-height:1.5;padding:3px 0;margin:0
    }
    #scene-lobby .tt-lobby-log>.lobby-chat-msg>button.chat-report-btn{transform:none;inset:auto}
    #scene-lobby .tt-lobby-log>.lobby-chat-msg>time{margin:0 4px}
    @container (max-width:430px){#scene-lobby .tt-lobby-log>.lobby-chat-msg:has(>.lobby-chat-msg-text){font-size:${opt.chatSize-1}px}}
    `:''}
    @media (max-width:660px){
      #scene-lobby>.tt-lobby-native.tt-lobby-open{grid-template-rows:none}
      #scene-lobby>.tt-lobby-native>.tt-lobby-side{grid-column:1;grid-row:auto}
    }
    #scene-create .tt-room-presets .tt-presets-row :is(input,select){min-width:0;max-width:100%;width:auto}
    #scene-create .tt-room-presets .tt-presets-row button::before{content:none}
    .tt-room-presets{box-sizing:border-box;display:grid;gap:.55rem;margin:0 0 1rem;padding:.85rem 1rem;border:1px solid #8886;border-radius:12px;background:var(--card-bg,transparent);color:inherit;width:100%;min-width:0;grid-column:1/-1}
    .tt-room-presets .tt-presets-row{display:flex;gap:.45rem;align-items:center;flex-wrap:wrap}
    .tt-room-presets :is(select,input[type="text"],button){box-sizing:border-box;min-width:0;max-width:100%;min-height:34px;border-radius:7px;border:1px solid #8889;padding:.32rem .55rem;background:var(--input-bg,var(--card-bg,Canvas));color:inherit;font:inherit;font-size:.89rem}
    .tt-room-presets :is(input[type="text"],select){flex:1 1 11rem}
    .tt-room-presets button{cursor:pointer}.tt-room-presets button:disabled{cursor:default;opacity:.48}
    .tt-room-presets button:not(:disabled):hover{border-color:#ee8b39}
    .tt-room-presets button.tt-primary{background:#ff9e4b;border-color:#ff9e4b;color:#251608;font-weight:650}
    .tt-room-presets small{font-size:.8rem;color:var(--text-muted,inherit);overflow-wrap:anywhere}.tt-room-presets small[data-error]{color:#eb755d}
  `;
  function element(tag,cls,label){
    const e=document.createElement(tag);
    if(tag==='button')e.type='button';
    if(cls)e.className=cls;
    if(label!=null)e.textContent=label;
    return e;
  }
  function chat(ctx,grid,panel,log,toggle){
    const {root,target,controller}=ctx;
    if(!grid||!panel||!log||!panel.contains(log)||grid.contains(panel)||panel.contains(grid))return;
    const section=panel.closest('section');
    const inPlace=legacyLobby[ctx.id] && section?.parentElement===grid.parentElement && section.contains(toggle);
    if(legacyLobby[ctx.id]&&!inPlace)return;
    const columns=inPlace?grid.parentElement:element('div','tt-lobby-columns');
    const left=inPlace?null:element('div','tt-lobby-left'),side=inPlace?section:element('aside','tt-lobby-side');
    const oldLabel=side.getAttribute('aria-label');
    side.setAttribute('aria-label','全体チャット');
    const markers=[];
    function move(node,to){
      const mark=document.createElement('template');node.before(mark);markers.push([node,mark]);to.append(node);
    }
    const parent=grid.parentElement;
    const parts=[grid,target('loading'),target('emptyState')].filter(e=>e && e.parentElement===parent);
    let group=panel;
    if(toggle && !panel.contains(toggle)){
      while(group.parentElement && !group.contains(toggle) && group.parentElement!==root && !group.parentElement.contains(grid) && !group.parentElement.matches('.scene'))group=group.parentElement;
    }
    if(group.contains(grid)||group===root)return;
    const scene=grid.closest('.scene');
    const split=scene && scene!==root && scene.parentElement===root && scene.contains(panel);
    const oldTop=log.scrollTop,wasAtBottom=log.scrollHeight-log.clientHeight-oldTop<50;
    if(inPlace){
      columns.classList.add('tt-lobby-columns','tt-lobby-native');
      side.classList.add('tt-lobby-side');
    }else{
      columns.append(left,side);
      if(split){
      const items=Array.from(root.children).filter(el=>el===scene||el.matches('.pub-breadcrumb,.scene-switcher'));
      items[0].before(columns);
      for(const el of items)move(el,left);
    }else{
      grid.before(columns);
      for(const el of parts)move(el,left);
    }
    if(toggle && !group.contains(toggle) && !toggle.contains(group))move(toggle,side);
      move(group,side);
    }
    const flex=[];
    for(let el=log.parentElement;el&&el!==side;el=el.parentElement)flex.push(el);
    log.classList.add('tt-lobby-log');
    const jump=element('button','tt-lobby-jump','↓ 最新へ');jump.hidden=true;if(opt.jump)side.append(jump);
    const bars=document.querySelectorAll('.topbar,body > header,header.navbar,.site-header,.navbar.fixed-top,[data-turbo-permanent] > header,.battle-room-bar,.cookie-consent-banner,[data-controller~="room-bar"],[data-ck-ask-target="banner"]');
    let pending=0,pinned=wasAtBottom;
    const updateJump=()=>jump.hidden=!side.classList.contains('tt-expanded')||log.scrollHeight-log.clientHeight-log.scrollTop<48;
    function rememberScroll(){
      if(!log.clientHeight)return;
      pinned=log.scrollHeight-log.clientHeight-log.scrollTop<4;
      updateJump();
    }
    function bottom(){log.scrollTop=log.scrollHeight;pinned=true;updateJump();}
    function offerName(event){
      const user=event.target.closest?.('.lobby-chat-msg-user');
      if(user&&!user.title&&user.scrollWidth>user.clientWidth)user.title=user.textContent.trim();
    }
    function layout(){
      const open=toggle?.getAttribute('aria-expanded')==='true'||panel.classList.contains('open')||!toggle;
      columns.classList.toggle('tt-lobby-open',!split||scene.classList.contains('active'));
      side.classList.toggle('tt-expanded',open);
      for(const el of flex)el.classList.toggle('tt-lobby-flex',open);
      resizeSoon();
    }
    function resizeSoon(){
      if(!pending)pending=requestAnimationFrame(size);
    }
    function size(){
      pending=0;
      if(!columns.classList.contains('tt-lobby-open'))return;
      const bounds=columns.getBoundingClientRect();
      if(!bounds.width)return;
      let top=8,foot=8;
      for(const bar of bars){
        const pos=getComputedStyle(bar).position;
        if(pos!=='fixed'&&pos!=='sticky')continue;
        const rect=bar.getBoundingClientRect();
        if(!rect.height||rect.bottom<=0||rect.top>=window.innerHeight)continue;
        if(bar.matches('.battle-room-bar,.cookie-consent-banner,[data-controller~="room-bar"],[data-ck-ask-target="banner"]'))foot=Math.max(foot,window.innerHeight-rect.top+8);
        else if(rect.height<200)top=Math.max(top,rect.bottom+8);
      }
      for(const [key,value] of [['--tt-lobby-top',top],['--tt-lobby-bars',top+foot],['--tt-lobby-inset',Math.max(top,bounds.top)+foot]]){
        const px=Math.ceil(value)+'px';
        if(side.style.getPropertyValue(key)!==px)side.style.setProperty(key,px);
      }
      if(pinned&&log.clientHeight&&log.scrollHeight-log.clientHeight-log.scrollTop>1)log.scrollTop=log.scrollHeight;
      updateJump();
    }
    const c=controller();
    if(opt.openChat && c && !inPlace)c.chatOpen=true;
    if(opt.openChat){
      if(!inPlace){panel.classList.add('open');toggle?.classList.add('open');}
      toggle?.setAttribute('aria-expanded','true');
    }
    layout();
    const changes=new MutationObserver(layout),incoming=new MutationObserver(updateJump);
    changes.observe(panel,{attributes:true,attributeFilter:['class']});
    if(toggle)changes.observe(toggle,{attributes:true,attributeFilter:['aria-expanded']});
    if(split)changes.observe(scene,{attributes:true,attributeFilter:['class']});
    incoming.observe(log,{childList:true});
    jump.addEventListener('click',bottom);
    log.addEventListener('scroll',rememberScroll,{passive:true});
    log.addEventListener('pointerover',offerName);
    for(const bar of bars)bar.addEventListener('transitionend',resizeSoon);
    window.addEventListener('resize',resizeSoon);
    window.addEventListener('scroll',resizeSoon,{passive:true});
    const sizes=typeof ResizeObserver==='function'?new ResizeObserver(resizeSoon):null;
    if(sizes)for(const el of new Set([columns,parent,root,log,...bars]))sizes.observe(el);
    const frame=requestAnimationFrame(()=>{if(wasAtBottom)bottom();else log.scrollTop=oldTop;});
    return {grid,log,panel,toggle,columns,close(){
      cancelAnimationFrame(frame);changes.disconnect();incoming.disconnect();
      sizes?.disconnect();cancelAnimationFrame(pending);
      log.removeEventListener('scroll',rememberScroll);
      log.removeEventListener('pointerover',offerName);
      for(const bar of bars)bar.removeEventListener('transitionend',resizeSoon);
      window.removeEventListener('resize',resizeSoon);window.removeEventListener('scroll',resizeSoon);
      log.classList.remove('tt-lobby-log');for(const el of flex)el.classList.remove('tt-lobby-flex');
      for(const [node,mark] of markers)if(mark.parentNode){
        if(columns.contains(node))mark.replaceWith(node);else mark.remove();
      }
      if(inPlace){
        columns.classList.remove('tt-lobby-native','tt-lobby-columns','tt-lobby-open');
        side.classList.remove('tt-lobby-side','tt-expanded');
        for(const key of ['--tt-lobby-top','--tt-lobby-bars','--tt-lobby-inset'])side.style.removeProperty(key);
        if(oldLabel==null)side.removeAttribute('aria-label');else side.setAttribute('aria-label',oldLabel);
        jump.remove();
      }else columns.remove();
    }};
  }

  function presetBox(ctx,field,controller){
    const {root,id,target}=ctx;
    const key=legacyLobby[id]||id;
    const vocab=key==='vocabulary-battle-lobby';
    const owner=controller?.currentUserValue??root.getAttribute('data-'+id+'-current-user-value');
    const storage='tt-room-templates-v1:'+key+':'+(owner||'local');
    const box=element('section','tt-room-presets'),line=element('div','tt-presets-row'),edit=element('div','tt-presets-row');
    box.setAttribute('data-turbo-temporary','');
    const heading=element('strong',null,(vocab?'単語帳':'曲')+'のルーム設定プリセット');
    const list=element('select'),name=element('input'),save=element('button','tt-primary','新規保存'),overwrite=element('button',null,'上書き'),del=element('button',null,'削除');
    const setDefault=element('button',null,'既定にする'),apply=element('button',null,'再適用');
    const info=element('small'),notice=element('small',null,'下のルーム設定を保存します。パスワードも含め、このブラウザーのTampermonkeyに保存されます。');
    name.type='text';name.placeholder='プリセット名';name.maxLength=48;name.autocomplete='off';
    name.setAttribute('aria-label','プリセット名');list.setAttribute('aria-label','保存したルーム設定');
    info.setAttribute('role','status');line.append(list,apply,setDefault);edit.append(name,save,overwrite,del);
    box.append(heading,line,edit,notice,info);
    const scene=field.closest('#scene-create,.scene'),form=field.closest('form');
    let anchor=form&&form!==scene&&scene?.contains(form)?form:field.closest('.form-group,.form-field,.room-create-field,.field,.create-field')||field;
    if(scene && scene!==anchor && !form){while(anchor.parentElement && anchor.parentElement!==scene && anchor.parentElement.childElementCount===1)anchor=anchor.parentElement;}
    if(anchor===field && field.closest('label'))anchor=field.closest('label');
    if(legacyLobby[id] && field.parentElement?.querySelector('label[for="roomName"]'))anchor=field.parentElement;
    anchor.before(box);
    const read=()=>{
      const data=GM_getValue(storage,null);
      return data && Array.isArray(data.list)?data:{list:[],preferred:''};
    };
    const current=()=>read().list.find(item=>item.id===list.value);
    const report=(message,error=false)=>{info.textContent=message;info.toggleAttribute('data-error',error);};
    const refresh=sel=>{
      const data=read();
      list.replaceChildren(new Option('プリセットを選択…',''));
      for(const entry of data.list)list.append(new Option((entry.id===data.preferred?'★ ':'')+entry.name,entry.id));
      list.value=data.list.some(entry=>entry.id===sel)?sel:'';
      const item=data.list.find(entry=>entry.id===list.value);
      name.value=item?.name||'';
      for(const b of [del,overwrite,apply,setDefault])b.disabled=!item;
      setDefault.textContent=item && data.preferred===item.id?'既定を解除':'既定にする';
    };
    const write=(data,selected,success)=>{
      try{GM_setValue(storage,data);refresh(selected);report(success);}catch{report('設定を保存できませんでした。',true);}
    };
    function snapshot(){
      const c=ctx.controller(), values={};
      for(const key of ['roomName','maxPlayers','roomPassword','gameMode','gameModeSelect','ratingRange','ipRestricted','zoneLayout']){
        const input=target(key);
        if(input)values[key]=input.type==='checkbox'?input.checked:input.value;
      }
      const mode=vocab?c?.selectedMode:c?.selectedBattleType;
      const pressed=':is(.selected,[aria-pressed="true"])';
      const modeSelector=vocab?'[data-mode]'+pressed:'[data-battle-type]'+pressed;
      values.mode=mode || root.querySelector(modeSelector)?.getAttribute(vocab?'data-mode':'data-battle-type')||'enjoy';
      if(!vocab)values.type=c?.selectedGameType||scene?.querySelector('[data-game-type]'+pressed)?.dataset.gameType||'typing';
      return values;
    }
    function choose(key,value,fn,prop){
      const c=ctx.controller();
      if(c?.[prop]===value)return true;
      const group=scene||root;
      const attr='data-'+key;
      const el=[...group.querySelectorAll('['+attr+']')].find(x=>x.getAttribute(attr)===value && !x.disabled && !x.closest('[hidden],[aria-disabled="true"],.is-hidden:not(#scene-create)'));
      if(!el || el.disabled || el.matches('.disabled,[aria-disabled="true"]'))return false;
      if(typeof c?.[fn]==='function')c[fn]({currentTarget:el,preventDefault(){}});
      else if(el.matches('[data-action]') && !(el.form && el.type==='submit'))el.click();
      return c?c[prop]===value:el.matches('.selected,[aria-checked="true"],[aria-pressed="true"]');
    }
    function restore(item){
      if(!item)return;
      const v=item.values;
      let complete=true;
      const put=key=>{
        if(!Object.hasOwn(v,key))return;
        const e=target(key);if(!e){complete=false;return;}
        if(e.tagName==='SELECT' && ![...e.options].some(o=>o.value===v[key]&&!o.disabled)){complete=false;return;}
        if(e.type==='checkbox')e.checked=Boolean(v[key]);else e.value=v[key];
        for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}));
        if(!e.validity?.valid && e.validity)complete=false;
      };
      if(!vocab){
        put('ipRestricted');
        if(target('ipRestricted'))ctx.controller()?.toggleIpRestricted?.();
        if(!choose('game-type',v.type||'typing','selectGameType','selectedGameType'))complete=false;
      }
      if(!choose(vocab?'mode':'battle-type',v.mode,vocab?'toggleMode':'toggleBattleType',vocab?'selectedMode':'selectedBattleType'))complete=false;
      for(const key of ['roomName','maxPlayers','roomPassword','gameMode','gameModeSelect','ratingRange','zoneLayout'])put(key);
      report(complete?'「'+item.name+'」を適用しました。':'一部の設定を復元できませんでした。作成前に内容を確認してください。',!complete);
    }
    function saveAs(replace){
      const data=read(),old=replace?current():null, title=name.value.trim();
      if(!title){report('プリセット名を入力',true);name.focus();return;}
      if(replace&&!old)return;
      if(data.list.some(e=>e.name===title&&e.id!==old?.id)){report('同じ名前が存在します。',true);return;}
      const entry={id:old?.id||crypto.randomUUID(),name:title,values:snapshot()};
      if(old)data.list=data.list.map(i=>i.id===old.id?entry:i);else data.list.push(entry);
      write(data,entry.id,'「'+title+'」を保存しました。');
    }
    list.onchange=()=>{refresh(list.value);if(list.value)restore(current());else report('現在のルーム設定を編集できます。');};
    save.onclick=()=>saveAs(false);overwrite.onclick=()=>saveAs(true);apply.onclick=()=>restore(current());
    setDefault.onclick=()=>{
      const data=read();data.preferred=data.preferred===list.value?'':list.value;
      write(data,list.value,data.preferred?'次回から自動で適用します。':'既定を解除しました。');
    };
    del.onclick=()=>{
      const data=read(),item=current();if(!item||!confirm('「'+item.name+'」を削除しますか?'))return;
      data.list=data.list.filter(i=>i.id!==item.id);
      if(data.preferred===item.id)data.preferred='';
      write(data,'','削除しました。');
    };
    box.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.target===name&&ev.key==='Enter')ev.preventDefault();});
    const first=opt.autoPreset?read().preferred:'';
    refresh(first);if(first)restore(current());
    return {box,field,storage,close(){box.remove();}};
  }

  let observer,waiting=0,scheduled=false;
  function mount(){
    scheduled=false;
    if(!document.body || !observer)return;
    for(const [root,ctx] of instances)if(!root.isConnected||!root.matches(roots)){
      ctx.chat?.close();ctx.presets?.close();instances.delete(root);
    }
    for(const root of document.querySelectorAll(roots)){
      if(!document.getElementById('tt-lobby-css')){
        const style=element('style',null,css);style.id='tt-lobby-css';document.head.append(style);
      }
      if(!instances.has(root)){
        const id=modes.find(k=>root.matches('[data-controller~="'+k+'"]'));
        const target=k=>root.querySelector('[data-'+id+'-target~="'+k+'"]');
        const controller=()=>{
          try{return (typeof unsafeWindow==='undefined'?window:unsafeWindow).Stimulus?.getControllerForElementAndIdentifier(root,id);}
          catch{return null;}
        };
        instances.set(root,{root,id,target,controller,deadline:Date.now()+10000});
      }
      const ctx=instances.get(root),t=ctx.target;
      const grid=t('roomGrid'),log=t('chatMessages');
      const toggle=t('chatToggle')||root.querySelector('#scene-lobby button[data-action*="#toggleChat"]');
      const panel=t('chatPanel')||(toggle?.nextElementSibling?.contains(log)?toggle.nextElementSibling:null);
      const c=ctx.controller(),field=t('roomName')||t('maxPlayers');
      if(ctx.chat&&(!ctx.chat.columns.isConnected || ctx.chat.grid!==grid || ctx.chat.panel!==panel || ctx.chat.log!==log || ctx.chat.toggle!==toggle)){
        ctx.chat.close();ctx.chat=null;
      }
      if(opt.lobby && !ctx.chat && grid && panel && log)ctx.chat=chat(ctx,grid,panel,log,toggle);
      if(ctx.presets && (ctx.presets.field!==field || !ctx.presets.box.isConnected)){
        ctx.presets.close();ctx.presets=null;
      }
      if(field && !ctx.presets && ((legacyLobby[ctx.id]||ctx.id)==='battle-lobby'?opt.songPresets:opt.wordPresets)){
        if(!c && Date.now()<ctx.deadline){clearTimeout(waiting);waiting=setTimeout(mount,150);}
        else ctx.presets=presetBox(ctx,field,c);
      }
    }
  }
  function stop(){
    observer?.disconnect();observer=null;clearTimeout(waiting);
    for(const ctx of instances.values()){ctx.chat?.close();ctx.presets?.close();}
    instances.clear();
  }
  function start(){
    if(!document.body)return;
    observer?.disconnect();
    observer=new MutationObserver(records=>{
      if(scheduled)return;
      const match=roots+','+tabs+',.tt-lobby-columns,.tt-room-presets';
      for(const r of records){
        if(r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1 && (n.matches(match)||n.querySelector(match)))){
          scheduled=true;queueMicrotask(mount);return;
        }
      }
    });
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-controller',...modes.map(id=>'data-'+id+'-target')]});
    mount();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  for(const name of ['turbo:load','turbo:render'])document.addEventListener(name,start);
  document.addEventListener('turbo:before-cache',stop);
  window.addEventListener('pageshow',start);window.addEventListener('pagehide',stop);
})();

(() => {
  'use strict';
  if (window.top !== window || document.__ttSoloGhost) return;
  document.__ttSoloGhost = true;

  const ids = soloGames;
  const rootSelector = ids.map(id => '[data-controller~="' + id + '"]').join(',');
  const replayAnchors = 'a[href*="/replay/"],a[href*="replay="]';
  const rankControls = replayAnchors + ',[data-movie-detail-ranking-id-param],[data-mv-page-ranking-id-param]';
  const modes = { roma: 'ローマ字', kana: 'かな', flick: 'フリック' };
  const positive = value => /^[1-9]\d*$/.test(String(value || '')) ? String(value) : '';
  const num = value => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value)) ? Number(value) : null;
  const text = node => (node?.textContent || '').replace(/\s+/g, ' ').trim();
  const format = raw => (raw / 2000).toFixed(2);
  const delta = raw => (raw > 0 ? '+' : '') + format(raw);
  let state = null;

  function replayLink(href, movie, base) {
    const u = localURL(href, base);
    if (!u) return '';
    const direct = /^\/play\/typing\/([1-9]\d*)\/replay\/([1-9]\d*)\/?$/.exec(u.pathname);
    if (direct) return direct[1] === movie ? direct[2] : '';
    if (u.pathname.replace(/\/$/, '') !== '/movie/show/' + movie) return '';
    return /^ranking:([1-9]\d*)$/.exec(u.searchParams.get('replay') || '')?.[1] || '';
  }

  function numberIn(value) {
    const m=String(value??'').replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);
    return m ? m[0] : null;
  }
  function metrics(row) {
    const leaves=[];
    function walk(n) {
      if(n.nodeType===3){if(n.textContent.trim()) leaves.push(n.textContent.trim()); return;}
      if(n.nodeType!==1 || n.matches('a[href*="/movie/show/"],a[href*="/play/"],a[href*="/user/"],a[href*="/my/play_history"],script,style,.ranking-name,.ranking-pos,[class*="title"],[class*="thumbnail"],.play-history-actions,form,button')) return;
      for(const ch of n.childNodes) walk(ch);
    }
    walk(row);
    const detail=leaves.join(' ').replace(/,/g,'');
    const field=(selectors,pattern)=>{
      for (const el of [row,...row.querySelectorAll(selectors)]) {
        for (const [key,value] of Object.entries(el.dataset||{})) if(pattern.test(key) && numberIn(value)!==null) return numberIn(value);
        if(el!==row){
          const icon=el.tagName==='I'||el.tagName==='SVG';
          const value=numberIn(text(el)) ?? numberIn(el.getAttribute('title')) ?? numberIn(el.getAttribute('aria-label'));
          if(value!==null) return value;
          if(icon){const sibling=el.nextSibling?.textContent?.trim().match(/^[\s:：]*(\d+(?:\.\d+)?)/); if(sibling) return sibling[1];}
        }
      }
      return null;
    };
    const pref=detail.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(?:点\s*)?(?=\s+\d+(?:\.\d+)?\s*%)/);
    const speed=detail.match(/(\d+(?:\.\d+)?)\s*打\s*[／/]\s*(分|秒)/);
    const time=row.querySelector('time');
    const date=detail.match(/\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:[ T]+\d{1,2}:\d{2}(?::\d{2})?)?/);
    return {
      score:field('.mtr > span[title*="スコア"],.mtr > :nth-child(3),.ranking-score,[data-score],.bi-trophy,.bi-trophy-fill,[title="スコア"]',/^score$/i)??pref?.[1],
      correct:field('[data-correct-count],.correct-count,[title="正打数"],[aria-label="正打数"]',/^(correctCount|totalCorrect)$/i)??detail.match(/正打数?\s*[:：]?\s*(\d+)/)?.[1],
      combo:field('[data-max-combo],[title="コンボ"],[title="最大コンボ"],.max-combo',/^maxCombo$/i),
      miss:field('[data-miss-count],.miss-count,.bi-x-circle,.bi-x-circle-fill,[title="ミス数"],[title="ミス"]',/^missCount$/i)??detail.match(/ミス数?\s*[:：]?\s*(\d+)/)?.[1],
      accuracy:field('[data-accuracy],.accuracy,[title="正打率"]',/^accuracy$/i)??detail.match(/正打率\s*[:：]?\s*(\d+(?:\.\d+)?)\s*%/)?.[1],
      speed:speed?speed[1]+'打/'+speed[2]:null,
      when:date?.[0]??stamp(time?.getAttribute('datetime'))
    };
  }
  function stamp(value){
    if(!value)return '';
    const s=String(value),d=new Date(s);
    if(/[TZ]|[+-]\d\d:\d\d$/.test(s)&&Number.isFinite(d.valueOf()))
      return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d);
    return s.match(/\d{4}[-/.]\d{1,2}[-/.]\d{1,2}(?: +\d{1,2}:\d{2})?/)?.[0]||'';
  }
  function labelFor(item){
    const m=item.stats, v=(x,s)=>x==null||x===''?'—':x+s;
    return [item.mine?'':item.name||'名前不明',v(m.score,'点'),'正打 '+v(m.correct,''),'最大コンボ '+v(m.combo,''),'ミス '+v(m.miss,''),v(m.accuracy,'%'),m.speed||'速度 —',m.when||'日時 —'].filter(Boolean).join(' ｜ ');
  }
  function enrich(item,track){
    const m=track.meta, stats=item.stats;
    if(!item.mine && m.user_name) item.name=m.user_name;
    const ok=track.events.reduce((sum,e)=>sum+Number(e.ok),0), miss=track.events.length-ok;
    stats.score??=format(track.final);
    stats.correct??=num(m.correct_count)??ok;
    stats.miss??=num(m.miss_count)??miss;
    let combo=0,max=0; for(const e of track.events){combo=e.ok?combo+1:0;max=Math.max(max,combo);}
    stats.combo??=num(m.max_combo)??max;
    stats.accuracy??=(100*ok/track.events.length).toFixed(1);
    stats.speed??=num(m.type_per_min)===null?null:Number(m.type_per_min)+'打/分';
    stats.when||=stamp(m.played_at||m.created_at);
    item.label=labelFor(item); item.loaded=true;
  }

  function historyEntries(doc, movie, base) {
    const result = new Map();
    for (const a of doc.querySelectorAll(replayAnchors)) {
      const id = replayLink(a.getAttribute('href'), movie, base);
      if (!id || result.has(id) || a.matches('[disabled],[aria-disabled="true"]')) continue;
      let row = a.closest('tr,li,article,[data-movie-id],.play-history-item,.play-history-row,.history-item,.history-row,.card');
      if (!row || row.querySelectorAll(replayAnchors).length !== 1) {
        row = a;
        for (let el=a.parentElement, n=0; el && n<6 && el.tagName!=='BODY'; el=el.parentElement,n++) {
          if(el.querySelectorAll(replayAnchors).length!==1) break;
          if(text(el).length>text(row).length) row=el;
          if(/\d{1,2}[:/.年月-]\d{1,2}|\d+\.\d+/.test(text(row))) break;
        }
      }
      const item={id,mine:true,stats:metrics(row)};
      item.label=labelFor(item);result.set(id,item);
    }
    return [...result.values()];
  }

  function detailEntries(doc, movie) {
    const result = new Map(), counts = new Map();
    const base = '/movie/show/' + movie;
    for (const b of doc.querySelectorAll(rankControls)) {
      if (b.matches('[disabled],[aria-disabled="true"]') ||
          b.closest('.ranking-row-utatap,[data-movie-detail-game-ranking-id-param],[data-mv-page-game-ranking-id-param],[data-mv-page-target~="gameRankingPanel"]')) continue;
      const href = b.getAttribute('href');
      const id = href && !href.startsWith('#') ? replayLink(href, movie, new URL(base,location.origin)) :
        positive(b.dataset.mvPageRankingIdParam||b.dataset.movieDetailRankingIdParam);
      if (!id || result.has(id)) continue;
      let row = b.closest('.mtr,.ranking-row,.ranking-item,.ranking-entry,tr,li');
      if(!row) {
        for(let el=b.parentElement;el && el.tagName!=='BODY';el=el.parentElement) {
          if(el.querySelectorAll(rankControls).length>1)break;
          if(el.querySelector('.ranking-pos,.ranking-name,a[href^="/user/"]') ||
              /^#?\d{1,2}(?:位)?$/.test(text(el.firstElementChild)) ||
              /^\s*#?\d{1,2}(?:位|\s)/.test(text(el))){row=el;break;}
        }
      }
      if (!row) continue;
      const panel = row.closest('[data-subtab],[data-tab],[role="tabpanel"],.ranking-body') || row.parentElement;
      const seen = (counts.get(panel) || 0) + 1;
      counts.set(panel, seen);
      const rank = Number(text(row.querySelector('.ranking-pos')).match(/\d+/)?.[0] ||
        text(row.firstElementChild).match(/^#?(\d+)(?:位)?$/)?.[1] || seen);
      if (!(rank >= 1 && rank <= TTA.current.top) || seen > TTA.current.top) continue;
      const tags = [];
      for (let el = row; el; el = el.parentElement) tags.push(el.dataset.tab, el.dataset.subtab, el.id, el.className);
      const group = tags.join(' ').toLowerCase().match(/(?:^|[-_\s])(roma(?:ji)?|kana|flick)(?=$|[-_\s])/);
      const type = group ? modes[group[1].replace('romaji','roma')] : '';
      const name=text(row.querySelector('.ranking-name,a[href^="/user/"]'))||'';
      const item={id,mine:false,name,group:type||'ランキング',rank,stats:metrics(row)};
      item.label=labelFor(item);result.set(id,item);
    }
    return [...result.values()];
  }

  function timeline(payload, movie) {
    const meta = payload?.ranking || payload?.meta || {};
    if (meta.movie_id != null && String(meta.movie_id) !== movie) throw Error('別の譜面の記録です。');
    const rows = payload?.typing_log || payload?.log;
    if (!Array.isArray(rows) || !rows.length) throw Error('打鍵ログが見つかりませんでした');
    const six = rows[0]?.length >= 6;
    let previous = 0, previousTime = -Infinity;
    const events = rows.map(row => {
      if (!Array.isArray(row) || row.length < 3) throw Error('未対応の形式です。');
      const at = num(row[0]), score = num(row[2]);
      if (at === null || score === null || at < previousTime) throw Error('未対応の形式です。');
      const ok = six ? Number(row[5]) === 1 : score >= previous;
      previous = score; previousTime = at;
      const line=num(row[3]);
      return {at, score, ok, line:Number.isInteger(line)&&line>=0?line:null, key:String(row[1]??'')};
    });
    return {events, raw:rows, meta, rawLyrics:typeof payload.lyrics==='string'?payload.lyrics:'', final:num(meta.score) ?? events[events.length-1].score, mode:modes[meta.typing_play_mode] || '', speed:num(meta.speed)};
  }

  let enginePromise;
  async function nativeEngine(){
    if(!enginePromise) enginePromise=(async()=>{
      for(const map of document.querySelectorAll('script[type="importmap"],script[type="importmap-shim"]')){
        try{
          const imports=JSON.parse(map.textContent).imports;
          const path=imports?.['typing_engine/replay_engine'] || (imports?.['typing_engine/'] && imports['typing_engine/']+'replay_engine');
          if(!path)continue;
          const url=new URL(path,document.baseURI);
          if(url.protocol==='https:' && (url.origin===location.origin || url.hostname==='d2kibbevux4y1g.cloudfront.net'))return (await import(url.href)).default;
        }catch{}
      }
      try{return (await import('typing_engine/replay_engine')).default;}catch{return null;}
    })();
    return enginePromise;
  }
  function lineAt(data,time){
    const rows=data?.lyricsArray||[]; let l=0,r=rows.length;
    while(l<r){const m=(l+r)>>>1;if(Number(rows[m][0])<=time)l=m+1;else r=m;}
    return l-1;
  }
  function buildTrack(track,c,Engine){
    let data=null, lyrics=[];
    if(track.rawLyrics && typeof c._parseLyrics==='function')try{data=c._parseLyrics(track.rawLyrics);}catch{}
    if(track.rawLyrics && typeof c._parseReplayLyrics==='function')try{lyrics=c._parseReplayLyrics(track.rawLyrics);}catch{}
    const engine=Engine ? new Engine({typingLog:track.raw,lyrics:lyrics.length?lyrics:(data||c.lyricsData)?.lyricsArray?.map(([time,text,kana])=>({time:Number(time),text,kana}))||[],rankingMeta:track.meta}) : null;
    return {...track,engine,data,byLine:new Map(),chart:null,frame:null,lastTime:-Infinity};
  }
  function ghostFrame(g,c,time,started){
    const d=g.data||c.lyricsData;
    if(d!==g.chart){g.byLine.clear();g.chart=d;g.frame=null;
      for(const e of g.events){const i=e.line??lineAt(d,e.at);if(!g.byLine.has(i))g.byLine.set(i,[]);g.byLine.get(i).push(e);}
    }
    if(time<g.lastTime || !started && g.lastTime!==-Infinity)g.engine?.reset();
    g.lastTime=started?time:-Infinity;
    const native=started?g.engine?.update(time):null;
    let index=started?(d?lineAt(d,time):native?.lineIndex??-1):-1;
    const active=Number.isInteger(c.count)?c.count-1:null;
    if(started && active!==null && c.lyricsData?.lyricsArray){
      const live=c.lyricsData.lyricsArray[active];
      if(active<0)index=-1;
      else if(live)index=d===c.lyricsData || Number(d?.lyricsArray?.[active]?.[0])===Number(live[0])?active:lineAt(d,Number(live[0]));
    }
    const entries=g.byLine.get(index)||[], n=started?atTime(entries,time):0;
    let f=g.frame;
    if(!f||f.index!==index||f.n>n){
      const ka=d?.typingKana?.[index]||[],ro=d?.typingRoma?.[index]||[], patterns=d?.typingArray?.[index]||[];
      const kanaMode=['kana','flick'].includes(g.meta.typing_play_mode);
      f=g.frame={index,n:0,currentCharIndex:0,typingKanaLine:ka,typingRomaLine:ro,nextChar:kanaMode?[...ka]:patterns.map(a=>[...a]),alreadyInput:'',alreadyInputRoma:'',kanaMode,unmatched:false,actual:''};
    }
    const settings={...(c._getInputSettings?.()||c._inputSettings||{}),kanaMode:f.kanaMode}, input=c.inputController;
    for(;f.n<n;f.n++){
      const e=entries[f.n];
      if(!e.ok){f.missAt=e.at;continue;}
      f.actual+=e.key;
      if(f.unmatched || !f.nextChar.length)continue;
      let result;
      for(const key of Array.from(e.key)){
        if(!f.nextChar.length)break;
        const copy=f.nextChar.map(x=>Array.isArray(x)?[...x]:x);
        if(g.meta.typing_play_mode==='flick')result=input?.processFlickInput?.(key,copy,settings);
        else if(f.kanaMode)result=input?.processKanaInput?.({key,code:/^[A-Za-z]$/.test(key)?'Key'+key.toUpperCase():key===' '?'Space':'',shiftKey:/^[A-Z]$/.test(key)},copy,settings);
        else result=input?.processRomaInput?.(key,copy,settings);
        if(!result?.updatedNextChar){f.unmatched=true;break;}
        f.nextChar=result.updatedNextChar;
        if(result.type==='char_complete'||result.type==='line_complete'){
          f.alreadyInput+=f.typingKanaLine[f.currentCharIndex]||'';
          f.currentCharIndex++;
        }
        f.alreadyInputRoma=f.kanaMode?f.typingRomaLine.slice(0,f.currentCharIndex).join(''):f.alreadyInputRoma+(result.inputChar??key);
      }
    }
    const i=started && !native?atTime(g.events,time):0;
    return {f,n,score:native?.score??(i?g.events[i-1].score:0),native};
  }

  function atTime(events, time) {
    let lo = 0, hi = events.length;
    while (lo < hi) {
      const m = lo + Math.floor((hi-lo)/2);
      if (events[m].at <= time) lo = m+1; else hi = m;
    }
    return lo;
  }

  function element(tag, label, cls) {
    const el = document.createElement(tag);
    if (label != null) el.textContent = label;
    if (cls) el.className = cls;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function opt(value,label) {
    const el = element('option',label); el.value = value; return el;
  }
  function msg(el,s) { if(el.textContent !== s) el.textContent = s; }

  function setup(root, id, movie) {
    const target = name => root.querySelector('[data-' + id + '-target~="' + name + '"]');
    const battle=isBattle(id);
    const ctx = {root, id, movie, dead:false};
    const panel = element('details',null,'tt-ghost-picker'), summary = element('summary','リプレイと競う');
    const controls = element('div',null,'tt-ghost-controls');
    const source = element('select'), choices = element('select');
    source.setAttribute('aria-label','リプレイの取得先');
    choices.className='tt-ghost-choices';
    choices.setAttribute('aria-label','リプレイ記録を選択');
    if(TTA.current.mine)source.append(opt('mine','自分のプレイ履歴'));
    if(TTA.current.rankReplay)source.append(opt('rank','この譜面のランキング'));
    const more = element('button','次の履歴を表示'), refresh = element('button','再読み込み');
    const off = element('button','相手を解除');
    const status = element('p','開くとこの譜面の記録を検索します。','tt-ghost-status');
    status.setAttribute('role','status');
    controls.append(source,choices,refresh,more,off); panel.append(summary,controls,status);
    // 対戦画面ではサイトの「section > aside + div」が直後のお題を中央寄せする。
    const hud=element(battle?'div':'aside',null,'tt-ghost-hud'),badge=element('strong','リプレイ対戦'),scoreLine=element('div');
    const main=element('div'), sub=element('div');
    const targets={};
    for(const [key,role,parent] of [['typedText','typed',main],['currentChar','current',main],['untypedText','untyped',main],['typedSub','typed',sub],['untypedSub','untyped',sub]]){
      const span=element('span',null,'tt-ghost-'+role);parent.append(span);targets[key]=span;
    }
    hud.setAttribute('aria-label','現在のライン');hud.append(badge);if(TTA.current.ghostScore)hud.append(scoreLine);hud.append(main);if(TTA.current.ghostSub)hud.append(sub);hud.hidden=true;
    function stopMiss(){
      hud.classList.remove('tt-ghost-flashing');
      hud.style.removeProperty('--tt-flash-color');
      hud.style.removeProperty('--tt-flash-alpha');
    }
    function paintMiss(elapsed,settings){
      if(!TTA.current.flash)return;
      if (!(elapsed>=0 && elapsed<.15) || settings.missEffect===false) {
        if(hud.classList.contains('tt-ghost-flashing'))stopMiss();
        return;
      }
      const color=settings.missEffectColor;
      if(typeof color==='string' && /^#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})$/i.test(color)){
        if(hud.style.getPropertyValue('--tt-flash-color')!==color)hud.style.setProperty('--tt-flash-color',color);
      }else hud.style.removeProperty('--tt-flash-color');
      hud.style.setProperty('--tt-flash-alpha',(TTA.current.flashOpacity/100*(1-elapsed/.15)).toFixed(3));
      hud.classList.add('tt-ghost-flashing');
    }
    function appearance(){
      if(typeof getComputedStyle!=='function')return;
      for(const [to,from] of [[main,target('typingMain')||target('typedText')?.parentElement],[sub,target('typingSub')||target('typedSub')?.parentElement],...Object.entries(targets).map(([k,to])=>[to,target(k)])]){
        if(!from)continue;
        const css=getComputedStyle(from);
        for(const prop of ['font-family','font-size','font-style','font-weight','font-variant-ligatures','letter-spacing','text-transform','line-height','color','opacity','text-shadow','-webkit-text-stroke-width','-webkit-text-stroke-color']){
          const val=css.getPropertyValue(prop);if(val && val!==to.style.getPropertyValue(prop))to.style.setProperty(prop,val);
        }
      }
    }
    let paintKey='',appearanceKey='', metadataRequest=null;
    const summaries=new Map(), groups=new Map();
    async function fillMissing(){
      if(!TTA.current.replayDetails)return;
      metadataRequest?.abort();metadataRequest=null;
      if(!panel.open||ctx.dead||loading)return;
      const req=metadataRequest=new AbortController(), queue=[...items.values()].filter(i=>!i.loaded);
      async function worker(){
        while(queue.length&&!req.signal.aborted){
          const item=queue.shift();
          try{
            const data=await readPlayResource('/api/ranking/'+item.id+'/typing_log',req.signal,true,true);
            if(req.signal.aborted||ctx.dead)return;
            const track=timeline(data,movie);enrich(item,track);summaries.set(item.id,{...item.stats});msg(item.option,item.label);
          }catch{}
        }
      }
      await Promise.all([worker(),worker()]);
    }
    const end = element('p',null,'tt-ghost-end'); end.hidden = true;
    let items = new Map(), next = null, visited = new Set(), loading = false, pending = null, ghost = null;
    let listRequest = null, logRequest = null, timer = 0, raf = 0, opened = false;
    function stopClock(){clearTimeout(timer);if(raf)window.cancelAnimationFrame(raf);timer=raf=0;}
    const cancelList = () => { listRequest?.abort(); listRequest = null; loading = false; };
    const cancelLog = () => { logRequest?.abort(); logRequest = null; pending = null; };
    function clearGhost() {
      cancelLog(); ghost = null; paintKey=appearanceKey=''; stopClock();stopMiss();
      hud.hidden = end.hidden = true; choices.value = ''; off.disabled = true;
    }
    function buttons(){
      more.hidden = source.value !== 'mine' || !next;
      more.disabled = loading; choices.disabled = loading || !items.size;
      off.disabled = !pending && !ghost;
    }
    function add(list) {
      for (const item of list) if (!items.has(item.id)) {
        if(summaries.has(item.id)){item.stats={...summaries.get(item.id),...Object.fromEntries(Object.entries(item.stats).filter(([,v])=>v!=null&&v!==''))};item.loaded=true;item.label=labelFor(item);}
        items.set(item.id,item); const option=item.option=opt(item.id,item.label);
        let group=choices;
        if(item.group){if(!groups.has(item.group)){const g=element('optgroup');g.label=item.group;groups.set(item.group,g);choices.append(g);}group=groups.get(item.group);}
        group.append(option);
      }
    }
    async function list(append=false){
      metadataRequest?.abort();cancelList(); const req = listRequest = new AbortController();
      if(!append) {
        clearGhost(); groups.clear(); items = new Map(); choices.replaceChildren(opt('','記録を選択…'));
        visited = new Set(); next = source.value === 'mine' ? historyURL(movie) : null;
      }
      loading = true; buttons(); msg(status,'この譜面のリプレイを探しています…');
      try {
        if(source.value==='mine'){
          if(next && !visited.has(next)) {
            const url = next; const doc = await readPlayResource(url,req.signal);
            if(req.signal.aborted || ctx.dead) return;
            visited.add(url); const found = historyEntries(doc,movie,url);
            next = nextHistory(doc,url,movie); if(visited.has(next)) next=null;
            add(found);
          }
          msg(status,'履歴を' + visited.size + 'ページ確認：この譜面のリプレイ ' + items.size + '件。' +
            (next?' 続けて検索 : [次の履歴を表示]':!items.size?' 再生リンクのある記録のみ有効です。':''));
        } else {
          next=null; const doc = await readPlayResource('/movie/show/'+movie,req.signal);
          if(req.signal.aborted || ctx.dead) return;
          add(detailEntries(doc,movie));
          msg(status,items.size?'入力方式別の上位'+TTA.current.top+'位から、再生できる記録を表示しています。':'再生可能な記録が見つかりませんでした');
        }
      } catch(e){ if(!req.signal.aborted) msg(status,e.message); }
      finally{if(listRequest===req){loading=false;buttons();void fillMissing();}}
    }
    function controller(){
      const w = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      try { return w.Stimulus?.getControllerForElementAndIdentifier(root,id); } catch { return null; }
    }
    async function select(){
      const item=items.get(choices.value);
      clearGhost();
      if(!item) { msg(status,'相手を解除しました。'); return; }
      choices.value=item.id; pending=item; const req = logRequest = new AbortController();
      msg(status,'打鍵ログを読み込んでいます…');buttons();
      try {
        const payload=await readPlayResource('/api/ranking/'+item.id+'/typing_log',req.signal,true,true);
        if(req.signal.aborted || ctx.dead) return;
        const track=timeline(payload,movie);
        const c=controller();if(!c) throw Error('プレイヤーに接続できません。読み込み用スクリプトの @grant unsafeWindow を確認して、ページを再読み込みしてください。');
        const Engine=await nativeEngine();if(req.signal.aborted||ctx.dead)return;
        enrich(item,track);summaries.set(item.id,{...item.stats});msg(item.option,item.label);
        ghost={...buildTrack(track,c,Engine),item};pending=null;paintKey=appearanceKey='';
        badge.textContent='相手：'+(item.mine?'自分の履歴':(item.name||'ランキング'))+' · '+item.stats.score+'点'+(track.mode?' · '+track.mode:'');
        msg(status,'準備完了：'+item.label+'。表示方式を選んで開始してください。');
        tick();
      } catch(e){if(!req.signal.aborted){clearGhost();msg(status,e.message);}}
      finally{if(!ctx.dead) buttons();}
    }
    let flashTimeout=0,waitUntil=0;
    function battleStatus(message,short=false){
      msg(badge,message);
      hud.hidden=false;
      if(short)flashTimeout=setTimeout(()=>{if(!ctx.dead&&!ghost)hud.hidden=true;},4800);
    }
    async function latestBattle(){
      if(ctx.dead||!root.isConnected)return;
      const c=controller();
      if(!c || (positive(c.movieIdValue)&&String(c.movieIdValue)!==movie)){
        waitUntil ||= Date.now()+12000;
        if(Date.now()<waitUntil)timer=setTimeout(latestBattle,120);
        else battleStatus('前回の記録：プレイヤーと接続できませんでした。',true);
        return;
      }
      if(c.gameState==='finished'||((c.isSpectatorValue || c.isWaitingPlayerValue)&&!c.isPracticeModeValue))return;
      const req=logRequest=new AbortController();
      const active=()=>!req.signal.aborted && !ctx.dead && root.isConnected && controller()===c &&
        positive(c.movieIdValue||root.dataset.btPlayMovieIdValue||root.dataset.battlePlayMovieIdValue)===movie && c.gameState!=='finished';
      battleStatus('この譜面の前回の記録を検索中…');
      try{
        let url=historyURL(movie), page=0, attempts=0;
        const tried=new Set();
        while(url && page++<5 && active()){
          const doc=await readPlayResource(url,req.signal);
          if(!active())return;
          const records=historyEntries(doc,movie,url);
          const date=item=>Date.parse((item.stats.when||'').replace(' ','T'));
          if(records.every(o=>Number.isFinite(date(o))))records.sort((a,b)=>date(b)-date(a));
          for(const item of records){
            if(tried.has(item.id))continue;
            tried.add(item.id);
            let track;
            try{
              const payload=await readPlayResource('/api/ranking/'+item.id+'/typing_log',req.signal,true,true);
              if(!active())return;
              track=timeline(payload,movie);
              if(track.meta.user_id!=null && positive(c.currentUserValue) && String(track.meta.user_id)!==String(c.currentUserValue))throw Error('自分の記録を確認できません。');
            }catch(err){
              if(!active())return;
              if((err.status===404||/打鍵ログがありません/.test(err.message)) && ++attempts<3)continue;
              throw err;
            }
            const Engine=await nativeEngine();
            if(!active())return;
            enrich(item,track);
            ghost={...buildTrack(track,c,Engine),item};paintKey=appearanceKey='';
            badge.textContent=[tried.size===1?'前回の自分':'直近の再生可能な記録',item.stats.score+'点',track.mode,item.stats.when].filter(Boolean).join(' · ');
            tick();
            return;
          }
          url=nextHistory(doc,url,movie);
        }
        if(active())battleStatus('この譜面で再生できる自分の記録が見つかりません。',true);
      }catch(e){
        if(active())battleStatus('前回の記録：'+(e.message||'取得できませんでした。'),true);
      }finally{
        if(logRequest===req)logRequest=null;
        if(!ctx.dead && !ghost && !flashTimeout)hud.hidden=true;
      }
    }

    function tick(){
      try{paint();}catch{
        stopClock();stopMiss();
        if(battle){ghost=null;battleStatus('前回のリプレイを表示できませんでした。',true);}
        else{clearGhost();msg(status,'リプレイを表示できませんでした。');}
      }
    }
    function paint(){
      stopClock();
      if(!ghost || ctx.dead || !root.isConnected) return;
      const c=controller();
      const stage=battle?c?.gameState:c?.stateValue;
      if(battle && (!c || (positive(c.movieIdValue)&&String(c.movieIdValue)!==movie) || ((c.isSpectatorValue||c.isWaitingPlayerValue)&&!c.isPracticeModeValue))){
        stopMiss();hud.hidden=end.hidden=true;return;
      }
      const playing=stage==='playing'||stage==='paused', finished=stage==='finished';
      if(playing && metadataRequest){metadataRequest.abort();metadataRequest=null;}
      hud.hidden=!playing; end.hidden=!finished || !TTA.current.ghostEnd;
      if(stage!=='playing'&&hud.classList.contains('tt-ghost-flashing'))stopMiss();
      if(c && (playing || finished)){
        const started=battle?(c._ytEverPlayed!==false||c._ytGaveUp||c._ytError||finished):Boolean(c._playbackStarted);
        const time=battle?Math.max(0,num(c.headTime)===null?(Number(c._gameTime?.())||0):Number(c.headTime)-(Number(c.timeOffset)||0)):Number(c.currentTime)||0;
        const {f,n,score:theirs,native}=ghostFrame(ghost,c,time,started),own=num(c.scoreController?.score??c.scoreController?.getStatus?.()?.score);
        const line=(a,b)=>'相手 '+format(a)+'　｜　あなた '+(b===null?'—':format(b))+'　｜　差 '+(b===null?'—':delta(b-a));
        msg(scoreLine,line(theirs,own)+(stage==='paused'?'　⏸':''));
        if(finished)msg(end,'リプレイ対戦結果：'+line(ghost.final,own));
        const settings=c.settingsController?.getSettings?.()||{};
        const roma=battle?c._getDisplayMode?.()==='roma':(c.inputMode?.kanaMode && settings.kanaModeDisplay==='roma') || c.inputMode?.display==='roma';
        const display=roma?'roma':'kana';
        if(main.dataset.mode!==display){
          main.dataset.mode=display;main.className='tt-ghost-line tt-ghost-'+(roma?'roma':'kana');sub.className='tt-ghost-line tt-ghost-'+(roma?'kana':'roma');
        }
        const look=[display,f.index,root.getAttribute('style'),document.documentElement.getAttribute('data-theme'),document.getElementById('tt-roma-font-style')?.textContent].join('|');
        if(look!==appearanceKey){appearanceKey=look;appearance();}
        const key=[f.index,n,display,settings.enlargeDakuten,settings.showSpaceSymbol,settings.scrollDisplay,settings.kanaScrollChars,settings.romaScrollChars,Boolean(c.displayController),native?.kanaPos].join('|');
        if(paintKey!==key){
          paintKey=key;
          const options={showSubText:true,enlargeDakuten:!!settings.enlargeDakuten,showSpaceSymbol:!!settings.showSpaceSymbol,scrollMode:!!settings.scrollDisplay,kanaScrollLength:settings.kanaScrollChars,romaScrollLength:settings.romaScrollChars};
          if(!f.unmatched && f.typingKanaLine.length && c.displayController?.updateTypingText){
            c.displayController.updateTypingText({...f,display,targets,settings:options});
          }else{
            const kana=f.typingKanaLine.join('')||(ghost.chart?.lyricsArray?.[f.index]?.[2]??ghost.engine?.lyrics?.[f.index]?.kana??'')||'';
            const pos=Math.min(kana.length,(!f.unmatched?f.alreadyInput.length: native?.lineIndex===f.index?native.kanaPos:f.alreadyInput.length)||0);
            const typed=f.kanaMode?f.alreadyInputRoma:f.actual;
            const ref=f.typingRomaLine.join('');
            let tail=0,chars=0;while(tail<f.typingKanaLine.length && chars+f.typingKanaLine[tail].length<=pos){chars+=f.typingKanaLine[tail++].length;}
            const part=f.nextChar[0],j=f.currentCharIndex;
            let active=f.kanaMode?(f.typingRomaLine[j]||''):(part?.[0]||'');
            let rest=part?active+f.typingRomaLine.slice(j+1).join(''):'';
            if(f.unmatched){
              rest=ref.toLowerCase().startsWith(typed.toLowerCase())?ref.slice(typed.length):f.typingRomaLine.slice(tail).join('');
              active=Array.from(rest)[0]||'';
            }
            const kanaActive=f.unmatched?(Array.from(kana.slice(pos))[0]||''):(f.typingKanaLine[j]||'');
            const [a,b,d]=roma?[typed,active,rest.slice(active.length)]:[kana.slice(0,pos),kanaActive,kana.slice(pos+kanaActive.length)];
            for(const [k,v]of Object.entries({typedText:a,currentChar:b,untypedText:d,typedSub:roma?kana.slice(0,pos):typed,untypedSub:roma?kana.slice(pos):rest})){
              const str=k==='typedText'||k==='typedSub'?wordTail(v,k==='typedText'?roma:!roma,settings):v;
              msg(targets[k],settings.showSpaceSymbol?str.replace(/ /g,'␣'):str);
            }
            followTyping(main);followTyping(sub);
          }
        }
        if(stage==='playing')paintMiss(time-f.missAt,settings);
      }
      if(battle&&finished)return;
      if(stage==='playing' && !document.hidden && typeof window.requestAnimationFrame==='function')raf=window.requestAnimationFrame(tick);
      else timer=setTimeout(tick,playing?80:250);
    }
    function mountUI(){
      if(battle){
        const line=target('typingMain')||root.querySelector('.battle-typing-ui .typing-main')||target('typingArea');
        if(line && hud.nextElementSibling!==line)line.before(hud);
        if(line && end.nextElementSibling!==hud)hud.before(end);
        return;
      }
      const mode=target('modeSelect'), play=target('playArea'), typing=target('typingArea'), result=target('resultCard') || target('resultOverlay');
      if(mode && panel.parentNode!==mode) mode.append(panel);
      if(typing && play?.contains(typing) && typing!==play) {
        if(hud.nextElementSibling!==typing) typing.before(hud);
      } else if(play && hud.parentNode!==play) play.prepend(hud);
      if(result && end.parentNode!==result) result.append(end);
    }
    function destroy(){
      ctx.dead=true;clearTimeout(flashTimeout);metadataRequest?.abort();cancelList();clearGhost();panel.remove();hud.remove();end.remove();
    }
    for(const e of ['keydown','keyup']) panel.addEventListener(e,ev=>ev.stopPropagation());
    choices.replaceChildren(opt('','記録を選択…'));next=null;buttons();
    panel.addEventListener('toggle',()=>{if(!panel.open){metadataRequest?.abort();}else if(!opened){opened=true;void list();}else void fillMissing();});
    refresh.addEventListener('click',()=>void list());
    more.addEventListener('click',()=>void list(true));
    source.addEventListener('change',()=>void list());
    choices.addEventListener('change',()=>void select());
    off.addEventListener('click',()=>{clearGhost();msg(status,'相手を解除しました。');});
    Object.assign(ctx,{mountUI,destroy,panel,hud,end});mountUI();
    if(battle){hud.classList.add('tt-battle-ghost');void latestBattle();}
    return ctx;
  }

  function style(){
    if(document.getElementById('tt-ghost-style'))return;
    const s=element('style');s.id='tt-ghost-style';
    s.textContent='.tt-battle-ghost{min-width:0;max-width:100%;flex:0 0 auto;grid-column:1/-1;pointer-events:none}.tt-battle-ghost strong,.tt-battle-ghost>div:not(.tt-ghost-line){font-size:.82rem;line-height:1.45}.tt-ghost-picker,.tt-ghost-hud,.tt-ghost-end{box-sizing:border-box;padding:.6rem .85rem;margin:.5rem 0;border:1px solid var(--border-color,#706761);border-radius:.6rem;color:inherit;background:var(--card-bg,transparent);text-align:left}.tt-ghost-picker summary{cursor:pointer;font-weight:650}.tt-ghost-controls{display:flex;gap:.4rem;flex-wrap:wrap;margin:.55rem 0}.tt-ghost-controls select,.tt-ghost-controls button{max-width:100%;min-width:0;font:inherit;color:inherit;background:var(--card-bg,Canvas);border:1px solid #8887;border-radius:.4rem;padding:.25rem .5rem}.tt-ghost-controls .tt-ghost-choices{flex:1 1 100%;width:100%}.tt-ghost-status{font-size:.88em;margin:.35rem 0 0}.tt-ghost-hud strong{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.tt-ghost-line{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4;min-height:1.35em}.tt-ghost-roma{font-size:var(--roma-font-size,1em);letter-spacing:var(--roma-letter-spacing,normal)}.tt-ghost-kana{font-size:var(--kana-font-size,1em);letter-spacing:var(--kana-letter-spacing,normal)}.tt-ghost-typed{color:var(--typed-color,inherit)}.tt-ghost-current{color:var(--current-char-color,#f79448)}.tt-ghost-untyped{color:var(--untyped-color,inherit)}.tt-ghost-hud{position:relative}.tt-ghost-hud.tt-ghost-flashing::after{content:"";display:block;position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:var(--tt-flash-color,var(--miss-effect-color,#d4836a));opacity:var(--tt-flash-alpha,0)}.tt-ghost-hud[hidden],.tt-ghost-end[hidden],.tt-ghost-controls [hidden]{display:none!important}';
    document.head.append(s);
  }
  const bRoot=':is([data-controller~="bt-play"],[data-controller~="battle-play"])', setting='tt-battle-previous-v1';
  const battleAttrs=battleGames.flatMap(id=>['movie-id','is-spectator','is-waiting-player','is-practice-mode','current-user'].map(k=>'data-'+id+'-'+k+'-value'));
  let observer;
  function sync(){
    const solo=/^\/play\/typing\/([1-9]\d*)\/?$/.exec(location.pathname)?.[1];
    let root=solo?document.querySelector(rootSelector):(GM_getValue(setting,false)===true?document.querySelector(bRoot):null);
    if(solo && (!TTA.current.soloReplay || !(TTA.current.mine || TTA.current.rankReplay)))root=null;
    const id=solo?root && ids.find(i=>root.matches('[data-controller~="'+i+'"]')):battleName(root);
    const movie=solo||positive(root?.getAttribute('data-'+id+'-movie-id-value'));
    const identity=solo||battleAttrs.map(k=>root?.getAttribute(k)||'').join(':');
    if(root && (!movie || root.getAttribute('data-'+id+'-replay-mode-value')==='true' ||
       (root.hasAttribute('data-'+id+'-movie-id-value') && root.getAttribute('data-'+id+'-movie-id-value')!==movie))) root=null;
    if(state && (state.root!==root || state.movie!==movie || state.identity!==identity)){state.destroy();state=null;}
    if(!root || !document.head)return;
    style();
    if(!state){state=setup(root,id,movie);state.identity=identity;}
    else state.mountUI();
  }
  function stop(){observer?.disconnect();observer=null;if(state)state.destroy();state=null;}
  function start(){
    observer?.disconnect();
    if(!document.body)return;
    sync();
    const watch=[bRoot,rootSelector,...[...ids,...battleGames].flatMap(id=>['modeSelect','playArea','typingArea','typingMain','resultCard','resultOverlay'].map(k=>'[data-'+id+'-target~="'+k+'"]'))].join(',');
    observer=new MutationObserver(records=>{
      if(state && (!state.root.isConnected || !isBattle(state.id)&&!state.panel.isConnected&&state.root.querySelector('[data-'+state.id+'-target~="modeSelect"]')))return sync();
      for(const r of records){
        if(r.type==='attributes' && (r.target===state?.root || r.target.matches(bRoot+','+rootSelector)))return sync();
        for(const node of r.addedNodes)if(node.nodeType===1&&(node.matches(watch)||node.querySelector(watch)))return sync();
      }
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-controller',...battleAttrs]});
  }
  document.addEventListener('tt-assist-battle-replay',()=>{if(observer)sync();});
  if(typeof GM_addValueChangeListener==='function')GM_addValueChangeListener(setting,(_key,_prev,_next,remote)=>{if(remote&&observer)sync();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
  for(const e of ['turbo:load','turbo:render'])document.addEventListener(e,start);
  document.addEventListener('turbo:before-cache',stop);
  window.addEventListener('pageshow',start);
  window.addEventListener('pagehide',stop);
})();

(() => {
  'use strict';
  if(window.top!==window || document.__ttLineTools)return;
  document.__ttLineTools=true;
  GM_addStyle(`
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"]),.battle-typing-area) { contain:inline-size; min-width:0; }
    `:''}
    [data-tt-stage-track] { min-width:0 !important; max-width:none !important; width:100% !important; box-sizing:border-box; margin-inline:0 !important; }
    [data-tt-stage-pass] { overflow:visible !important; }
    [data-tt-stage-video],[data-tt-stage-play] {
      width:var(--tt-stage-w) !important; max-width:none !important; min-width:0 !important;
      align-self:flex-start; justify-self:start; margin-inline:0 !important; box-sizing:border-box !important;
      translate:var(--tt-stage-x,0px) 0; overflow-anchor:none;
    }
    [data-tt-stage-play] {zoom:var(--tt-stage-zoom,1);}
    [data-tt-stage-video]:not(.battle-play-video--hidden) iframe {width:100% !important;max-width:100% !important;}
    [data-tt-stage-video][data-tt-stage-ratio]:not(.battle-play-video--hidden) {
      height:var(--tt-stage-h) !important;max-height:none !important;min-height:0 !important;
      padding-block:0 !important;
    }
    [data-tt-stage-video][data-tt-stage-ratio] iframe {height:100% !important;max-height:100% !important;}
    [data-tt-stage-board] {
      position:absolute !important;box-sizing:border-box !important;
      inset:var(--tt-board-y,0px) auto auto var(--tt-board-x,0px) !important;
      height:var(--tt-board-h) !important;max-height:none !important;min-height:0 !important;
      width:var(--tt-board-w) !important;min-width:0 !important;max-width:none !important;
      margin:0 !important;overflow:hidden;transform:none !important;overflow-anchor:none;
    }
    [data-tt-stage-board]:not(.is-hidden):not(.scoreboard-none):not([hidden]) {display:flex !important;flex-direction:column !important;}
    [data-tt-board-height]:not([data-tt-stage-board]) { box-sizing:border-box;min-height:0 !important;height:var(--tt-board-h) !important;max-height:var(--tt-board-h) !important;overflow-y:auto; }
    [data-tt-stage-board] :is([data-bt-score-target~="scoreboardBody"],[data-battle--scoreboard-target~="scoreboardBody"],[data-battle-scoreboard-target~="scoreboardBody"],.battle-scoreboard-body) {
      flex:1 1 auto !important;min-height:0 !important;height:auto !important;max-height:none !important;overflow-y:auto !important;overflow-x:hidden !important;overscroll-behavior:contain;
    }
    [data-bt-score-scoreboard-mode-value="none"] > section[data-tt-stage-board]{display:none!important}
    [data-bt-play-target="videoArea"].is-collapsed[data-tt-stage-video]{height:0!important;min-height:0!important}
    [data-tt-stage-board] .battle-score-player { flex:none;min-width:0;max-width:100%; }
    ${opt.alignCheer?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player > .battle-cheer-effect {
      position:absolute !important;inset:auto var(--tt-cheer-right,40%) 0 auto !important;
      max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap !important;
      font-size:.9em;line-height:1.15;pointer-events:none;z-index:1;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row {
      display:grid !important;grid-template-columns:2.2em minmax(0,1fr) auto auto 5.4em minmax(2em,14%) var(--tt-count-col,3.6rem) !important;
      grid-template-rows:auto;align-items:center;gap:0 .28em !important;min-width:0;white-space:nowrap !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > * { grid-row:1;white-space:nowrap !important;min-width:0 !important;max-width:100%;box-sizing:border-box; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-rank { grid-column:1; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-name { grid-column:2;overflow:hidden;text-overflow:ellipsis;width:auto !important; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-supporter { grid-column:3; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-received { grid-column:4; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > :is(.battle-score-received,.battle-score-supporter) {
      position:static !important;display:inline-block;font-size:.82em;line-height:1.1;max-width:5.8em;margin:0 !important;padding-block:0 !important;
      text-overflow:ellipsis;overflow:hidden;font-variant-numeric:tabular-nums;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-value {grid-column:5;width:100% !important;text-align:right;font-variant-numeric:tabular-nums;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-progress {grid-column:6;width:100% !important;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-row > .battle-score-miss {grid-column:7;text-align:right;}
    `:''}
    [data-tt-stage-board] .battle-score-input-row {min-width:0;flex-wrap:nowrap !important;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"])
      :is([data-bt-play-target~="typingMain"],[data-battle-play-target~="typingMain"],.battle-typing-ui > .typing-main,.battle-typing-ui > .typing-sub,.tt-bp-kana-line) {
      text-align:left!important;justify-content:flex-start!important;column-gap:0!important;margin-inline-start:0!important;
    }
    [data-tt-stage-board] .battle-score-input-text {min-width:0;white-space:nowrap;overflow:hidden;}
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-ui,:is([data-bt-play-target~="typingUi"],[data-battle-play-target~="typingUi"]),.progress-bars,.progress-bar-wrap,.tt-battle-ghost,.typing-next-lyric-wrap) {
      box-sizing:border-box; min-width:0 !important; max-width:none !important; width:100% !important;
    }
    `:''}
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line,.typing-lyric,.typing-next-lyric,.typing-next-lyric-wrap,.tt-battle-ghost>div) {
      box-sizing:border-box; min-width:0; max-width:100%; white-space:nowrap !important; word-break:normal !important;
      overflow-wrap:normal !important; overflow:clip !important; text-overflow:clip !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line) {
      position:relative; width:100% !important; max-width:none !important; scroll-behavior:auto !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line) > span { white-space:pre !important; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.typing-lyric,.typing-next-lyric) span { white-space:nowrap !important; }
    `:''}
    ${opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .typing-lyric { line-height:1.85;min-height:1.85em; }
    `:''}
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .typing-next-lyric { flex:1 1 auto; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .typing-next-line-speed { flex-shrink:0;white-space:nowrap; }
    `:''}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .tt-battle-ghost { padding-inline:0;border-inline:0; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .tt-battle-ghost > :not(.tt-ghost-line) { padding-inline:.6rem; }
    ${opt.alignScore?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player { --tt-count-col:${opt.countWidth}rem; }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player > :is(.battle-score-row,.battle-score-input-row) {
      box-sizing:border-box !important;width:100% !important;min-width:0 !important;max-width:100% !important;
      padding-inline-end:0 !important;margin-inline:0 !important;border-inline-end-width:0 !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player > .battle-score-input-row {
      display:grid !important;grid-template-columns:minmax(0,1fr) max-content var(--tt-count-col) !important;
      column-gap:.28em;align-items:center;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player .battle-score-input-text {grid-column:1;min-width:0;white-space:nowrap;overflow:hidden;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player .battle-score-speed {grid-column:2;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player .battle-score-combo {grid-column:3;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) .battle-score-player :is(.battle-score-miss,.battle-score-combo) {
      display:block !important;box-sizing:border-box !important;width:var(--tt-count-col) !important;
      min-width:0 !important;max-width:none !important;justify-self:end !important;
      margin-inline:0 !important;padding-inline:0 !important;text-align:center !important;
      font-variant-numeric:tabular-nums;white-space:nowrap;position:static !important;
    }
    `:''}
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line,.typing-lyric,.typing-next-lyric,.typing-next-lyric-wrap) {
      overflow:clip !important;white-space:nowrap !important;overflow-anchor:none;
    }
    `:''}
    ${opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line) {
      min-height:1lh !important;height:1lh !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.typing-lyric,.typing-next-lyric) {
      line-height:1.85 !important;min-height:1.85em !important;height:1.85em !important;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) .typing-next-lyric-wrap {display:flex;align-items:center;flex-wrap:nowrap;gap:.5rem;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) .typing-next-line-speed {line-height:1.25;max-height:1.4em;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.typing-lyric,.typing-next-lyric):empty {display:block !important;}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(:is([data-bt-play-target~="interludeSkipIndicator"],[data-battle-play-target~="interludeSkipIndicator"]),.battle-interlude-skip-indicator,:is([data-bt-play-target~="requiredSpeed"],[data-battle-play-target~="requiredSpeed"]),.battle-required-speed) {
      position:static !important;box-sizing:border-box !important;
      height:1.55rem !important;min-height:1.55rem !important;max-height:1.55rem !important;
      margin-block:0 !important;padding-block:0 !important;line-height:1.55rem !important;
      white-space:nowrap;overflow:clip;flex-shrink:0;overflow-anchor:none;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.battle-interlude-skip-indicator,:is([data-bt-play-target~="interludeSkipIndicator"],[data-battle-play-target~="interludeSkipIndicator"])) {
      display:flex !important;align-items:center;justify-content:center;gap:.35em;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.battle-interlude-skip-indicator,:is([data-bt-play-target~="interludeSkipIndicator"],[data-battle-play-target~="interludeSkipIndicator"])).is-hidden {
      visibility:hidden !important;pointer-events:none;
    }
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.battle-interlude-skip-indicator,:is([data-bt-play-target~="interludeSkipIndicator"],[data-battle-play-target~="interludeSkipIndicator"])):not(.is-hidden):not([hidden]) ~ :is(.battle-required-speed,:is([data-bt-play-target~="requiredSpeed"],[data-battle-play-target~="requiredSpeed"])),
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.battle-required-speed,:is([data-bt-play-target~="requiredSpeed"],[data-battle-play-target~="requiredSpeed"])).is-hidden,
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])):has(:is(.battle-required-speed,:is([data-bt-play-target~="requiredSpeed"],[data-battle-play-target~="requiredSpeed"])):not(.is-hidden):not([hidden])) :is(.battle-interlude-skip-indicator,:is([data-bt-play-target~="interludeSkipIndicator"],[data-battle-play-target~="interludeSkipIndicator"])).is-hidden {
      display:none !important;
    }
    `:''}
    ${opt.noWrap || opt.stable?`
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])):not([data-tt-auto-width]) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line) {overflow:hidden !important;}
    `:''}
    [data-tt-auto-width] :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line,.typing-lyric,.typing-next-lyric,.typing-next-lyric-wrap) {white-space:nowrap !important;overflow:clip !important;text-overflow:clip !important;word-break:normal !important;}
    [data-tt-auto-width] :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line)>span {white-space:pre !important;}
    .tta-next-row.tta-next-row {display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:.36rem!important;min-width:0;white-space:nowrap;margin-inline-start:0!important;padding-inline-start:0!important;text-indent:0!important;text-align:left!important}
    .tta-next-row>.tta-next-speed {position:static!important;padding-inline:0!important;text-indent:0!important;justify-content:flex-start!important;order:-1!important;margin:0!important;flex:0 0 auto!important;width:auto!important;max-width:none!important;white-space:pre!important;text-align:left!important;letter-spacing:normal}
    .tta-next-row>.tta-next-text {flex:1 1 0!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important;text-align:left!important;margin:0!important}
    :is([data-controller~="bt-play"],[data-controller~="battle-play"]) :is(.battle-typing-area,:is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])) :is(.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line) {overflow:hidden!important;scroll-behavior:auto!important}
    .tt-solo-hold { margin:.7rem 0 0; padding:.55rem 0; border-top:1px solid var(--border-color,#8886); }
    .tt-solo-hold .setting-row { display:flex;align-items:center;justify-content:space-between;gap:.5rem; }
    .tt-solo-hold small { display:block; margin-top:.35rem; color:var(--text-muted,inherit); line-height:1.5; }
    :is(.tt-solo-hold,[data-tp-set-target="panel"] .tt-line-cues,[data-tp-set-target="panel"] .tt-play-size) .toggle-switch { position:relative;display:inline-block;box-sizing:border-box;border:0;width:2.4rem;height:1.3rem;flex:none;cursor:pointer;border-radius:1rem;background:#7778;padding:0; }
    :is(.tt-solo-hold,[data-tp-set-target="panel"] .tt-line-cues,[data-tp-set-target="panel"] .tt-play-size) .toggle-switch::after { content:"";position:absolute;top:.15rem;left:.15rem;width:1rem;height:1rem;border-radius:50%;background:white;transform:none; }
    :is(.tt-solo-hold,[data-tp-set-target="panel"] .tt-line-cues,[data-tp-set-target="panel"] .tt-play-size) .toggle-switch.on {background:var(--accent,#f07823);}
    :is(.tt-solo-hold,[data-tp-set-target="panel"] .tt-line-cues,[data-tp-set-target="panel"] .tt-play-size) .toggle-switch.on::after {left:1.25rem;transform:none;}
    [data-tp-set-target="panel"] .tt-play-size{display:grid;gap:.5rem;margin-block:1rem;font-size:.84rem}
    [data-tp-set-target="panel"] .tt-play-size .num-stepper{display:flex;gap:.35em;align-items:center}
    [data-tp-set-target="panel"] .tt-play-size .num-stepper button{font:inherit;border:1px solid var(--border-color,#8886);background:transparent;color:inherit;border-radius:.4rem;min-width:28px;min-height:28px;cursor:pointer}
    [data-tp-set-target="panel"] .tt-line-cues{display:grid!important;gap:.55rem;width:100%;font-size:.82rem}
    [data-tp-set-target="panel"] .tt-line-cues input[type=range]{width:clamp(100px,25vw,145px);accent-color:var(--accent)}
    .tt-line-cues {margin-top:.35rem;}
    .tt-line-cues small {display:block;color:var(--text-muted,inherit);line-height:1.55;margin-top:.35rem;}
    .tt-line-cue,.tt-replay-option,.tt-play-size .setting-row {display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;justify-content:space-between;}
    .tt-tone-controls,.tt-line-cues .setting-slider {display:flex;align-items:center;gap:.5rem;}
    .tt-line-cues .slider-val {min-width:4.5ch;text-align:right;font-variant-numeric:tabular-nums;}
    .tt-line-cues .tt-tone-preview {font:inherit;font-size:.8rem;padding:.2rem .45rem;white-space:nowrap;background:transparent;color:inherit;border:1px solid var(--border-color,#8887);border-radius:.4rem;cursor:pointer;}
    .tt-line-cues .tt-tone-preview:disabled {opacity:.45;cursor:default;}
    .tt-replay-option {margin-top:.45rem;padding-top:.55rem;border-top:1px solid var(--border-color,#8885);}
    .tt-replay-switch,.tt-play-size .toggle-switch {border:0;padding:0;cursor:pointer;flex-shrink:0;}
    .tt-play-size .tt-layout-option {flex-wrap:nowrap;}
    .tt-play-size .tt-layout-option .setting-label {min-width:0;white-space:normal;line-height:1.45;}
    .tt-play-size .tt-layout-scale[aria-disabled="true"] {opacity:.5;}
    .tt-play-size .tt-layout-hint {display:block;font-size:.8rem;color:var(--text-muted,inherit);line-height:1.55;margin-top:.35rem;}
    .tt-play-size .num-value {min-width:5ch;text-align:center;}
    [data-tt-replay-lyric] :is(.typing-lyric,[data-tp-replay-target~="currentLyric"],[data-tp-game-target~="currentLyric"],[data-typing-replay-target~="currentLyric"],[data-typing--replay-target~="currentLyric"],[data-typing--game-target~="currentLyric"],[data-typing-game-target~="currentLyric"]) { color:var(--tt-replay-lyric) !important; }
    [data-tt-replay-next-lyric] :is(.typing-next-lyric,[data-tp-replay-target~="nextLyric"],[data-tp-game-target~="nextLyric"],[data-typing-replay-target~="nextLyric"],[data-typing--replay-target~="nextLyric"],[data-typing--game-target~="nextLyric"],[data-typing-game-target~="nextLyric"]) { color:var(--tt-replay-next-lyric) !important; }
    [data-tt-replay-typed] :is(.typing-main .typed,.typing-sub .typed,.target-typed,.replay-char-correct,[data-tp-game-target~="typedText"],[data-tp-game-target~="typedSub"]) { color:var(--tt-replay-typed) !important; }
    [data-tt-replay-current-char] :is(.typing-main .current,.target-next,[data-tp-game-target~="currentChar"]) { color:var(--tt-replay-current-char) !important; }
    [data-tt-replay-untyped] :is(.typing-main .untyped,.target-remaining,[data-tp-game-target~="untypedText"],[data-tp-game-target~="untypedSub"]) { color:var(--tt-replay-untyped) !important; }
  `);
  const videoSelector=':is([data-bt-play-target~="videoArea"],[data-battle-play-target~="videoArea"]),.battle-play-video';
  const scoreboardSelector='[data-controller~="bt-score"] > section:has([data-bt-score-target~="scoreboardBody"]),[data-battle--scoreboard-target~="scoreboard"],[data-battle-scoreboard-target~="scoreboard"],.battle-scoreboard';
  function watchNext(root){
    const speeds='.typing-next-line-speed,[data-tp-game-target~="nextLineSpeed"],:is([data-bt-play-target~="nextLineSpeed"],[data-battle-play-target~="nextLineSpeed"]),[data-typing--game-target~="nextLineSpeed"],[data-typing-game-target~="nextLineSpeed"]';
    const lyrics='.typing-next-lyric,[data-tp-game-target~="nextLyric"],:is([data-bt-play-target~="nextLyric"],[data-battle-play-target~="nextLyric"]),[data-typing--game-target~="nextLyric"],[data-typing-game-target~="nextLyric"]';
    function arrange(speed){
      const parent=speed.parentElement;
      if(!parent)return;
      const lyric=[...parent.children].find(child=>child.matches(lyrics));
      if(!lyric || (!parent.matches('.typing-next-lyric-wrap') && parent.children.length>2))return;
      const raw=speed.textContent.trim();
      if(!raw)return;
      if(speed.querySelector('.tta-next-speed-value') && lyric.classList.contains('tta-next-text') && parent.classList.contains('tta-next-row'))return;
      if(speed.querySelector('.tta-next-speed-value')){
        parent.classList.add('tta-next-row');lyric.classList.add('tta-next-text');return;
      }
      const value=raw.replace(/^NEXT\s*[:：]?\s*/i,'').trim();
      if(!/\d/.test(value))return;
      parent.classList.add('tta-next-row');lyric.classList.add('tta-next-text');
      speed.classList.add('tta-next-speed');
      speed.replaceChildren(...nextLabel(value));
    }
    const scan=()=>root.querySelectorAll(speeds).forEach(arrange);
    const observer=new MutationObserver(records=>{
      for(const r of records){
        const target=r.target.nodeType===1?r.target:r.target.parentElement;
        const speed=target?.closest(speeds)||r.addedNodes?.[0]?.parentElement?.closest(speeds);
        if(speed)arrange(speed);
        else if([...r.addedNodes].some(n=>n.nodeType===1 && (n.matches(speeds+','+lyrics)||n.querySelector(speeds)))){scan();break;}
      }
    });
    observer.observe(root,{childList:true,subtree:true,characterData:true});
    scan();
    return ()=>observer.disconnect();
  }
  function markBattleRows(root){
    if(!root.matches('[data-controller~="bt-play"]'))return;
    const get=part=>root.querySelector('[data-bt-play-target~="'+part+'"]');
    const mark=(element,name)=>{
      if(element && !element.classList.contains(name))element.classList.add(name);
    };
    const main=get('typingMain'),sub=get('typedSub')?.parentElement;
    mark(main,'typing-main');
    if(sub && sub.contains(get('untypedSub')) && !sub.contains(main))mark(sub,'typing-sub');
    if(main?.parentElement?.matches('section') && get('typingArea')?.contains(main.parentElement))mark(main.parentElement,'battle-typing-ui');
    mark(get('currentLyric'),'typing-lyric');
    const next=get('nextLyric'),speed=get('nextLineSpeed');
    mark(next,'typing-next-lyric');mark(speed,'typing-next-line-speed');
    if(next && speed && next.parentElement===speed.parentElement)mark(next.parentElement,'typing-next-lyric-wrap');
    for(const name of ['phraseProgress','songProgress']){
      const bar=get(name)?.parentElement;
      if(bar?.getAttribute('role')==='progressbar'){
        mark(bar,'progress-bar-wrap');
        if(bar.parentElement?.querySelectorAll('[role=progressbar]').length===2)mark(bar.parentElement,'progress-bars');
      }
    }
  }
  function watchBattle(root){
    let area,video,board,baseline=0,ratio=0,frame=0,remeasure=true,dead=false;
    let layoutKey='';
    const marked=new Map();
    const mark=(node,name)=>{
      if(!marked.has(node))marked.set(node,new Set());
      marked.get(node).add(name);
      node.setAttribute(name,'');
    };
    function clear() {
      for(const [node,keys] of marked)for(const key of keys)node.removeAttribute(key);
      marked.clear();
      for(const node of [area,video,board])if(node){
        for(const key of ['stage-x','stage-w','stage-zoom','stage-h','board-x','board-y','board-h','board-w'])node.style.removeProperty('--tt-'+key);
      }
    }
    const set=(node,key,value)=>{
      const k='--tt-'+key;
      if(node.style.getPropertyValue(k)!==value)node.style.setProperty(k,value);
    };
    function schedule(measure=false){
      if(dead)return;
      if(measure===true)remeasure=true;
      if(!frame)frame=requestAnimationFrame(layout);
    }
    const measure=()=>schedule(true);
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>schedule()):null;
    let currentLine=null,peak=0,lineEpoch=0,stage=null,stretchFrame=0;
    const textRows='.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line,.typing-lyric,.typing-next-lyric';
    function lineWidth(row,zoom) {
      if(!row.textContent || !row.getClientRects().length)return 0;
      let text=0;
      if(typeof document.createRange==='function'){
        const range=document.createRange();
        range.selectNodeContents(row);
        if(typeof range.getBoundingClientRect==='function')text=range.getBoundingClientRect().width;
      }
      const css=getComputedStyle(row);
      const pads=(parseFloat(css.paddingLeft)||0)+(parseFloat(css.paddingRight)||0);
      const inner=row.clientWidth||0;
      const edge=Math.max(0,(area.offsetWidth||0)-inner);
      if(row.scrollWidth>inner+1)text=Math.max(text,(row.scrollWidth-pads)*zoom);
      return text>0 ? Math.ceil(text+(pads+edge)*zoom+3) : 0;
    }
    function scrollWords(){
      const c=controller(root,battleName(root));
      const settings=c?.settingsController?.getSettings?.() || {};
      const roma=c?._getDisplayMode?.()==='roma';
      const typed=area.querySelector('[data-'+battleName(root)+'-target~="'+(roma?'typedText':'typedSub')+'"]');
      if(typed && !typed.children.length && typed.textContent && typeof c?.alreadyInputRoma==='string'){
        const whole=settings.showSpaceSymbol?c.alreadyInputRoma.replace(/ /g,'␣'):c.alreadyInputRoma;
        const tail=wordTail(whole,true,settings);
        if(whole.endsWith(typed.textContent) && typed.textContent!==tail)typed.textContent=tail;
      }
      for(const row of area.querySelectorAll('.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line'))followTyping(row);
    }
    function stretch(){
      stretchFrame=0;
      if(dead || !area?.isConnected || !area.getClientRects().length)return;
      scrollWords();
      if(!prefs.expandLines || !stage)return;
      const {left,size,limit}=stage;
      const c=controller(root,battleName(root));
      const index=Number.isInteger(c?.count)?c.count:lineEpoch;
      const id=[index,size.zoom,size.width,limit].join(':');
      if(id!==currentLine){peak=0;currentLine=id;}
      if(peak<limit){
        for(const row of area.querySelectorAll(textRows)){
          peak=Math.max(peak,lineWidth(row,size.zoom));
          if(peak>=limit)break;
        }
      }
      const width=Math.min(limit,Math.max(size.width,peak));
      set(area,'stage-w',width/size.zoom+'px');
      scrollWords();
      const shift=parseFloat(area.style.getPropertyValue('--tt-stage-x'))||0;
      const delta=left-area.getBoundingClientRect().left;
      if(Math.abs(delta)>.5)set(area,'stage-x',shift+delta/size.zoom+'px');
    }
    function queueStretch(reset=false){
      if(reset){lineEpoch++;currentLine=null;}
      if(!dead && !stretchFrame)stretchFrame=requestAnimationFrame(stretch);
    }
    function lineMutation(r){
      let node=r.target.nodeType===1?r.target:r.target.parentElement;
      if(node===root && r.type==='childList'){
        node=r.addedNodes[0]?.parentElement;
        if(!node && r.removedNodes[0]?.nodeType===3)queueStretch();
      }
      if(!area || !node || !area.contains(node))return;
      if(!prefs.expandLines){
        if(r.type!=='attributes' && node.closest('.typing-main,.typing-sub,.tt-ghost-line,.tt-bp-kana-line'))queueStretch();
        return;
      }
      if(r.type==='attributes'){
        if(node.matches('.typing-next-line-speed,.tt-battle-ghost,.battle-typing-ui,.typing-main,.typing-sub'))queueStretch();
        return;
      }
      const row=node.closest(textRows);
      if(!row)return;
      const nextLine=row.matches('.typing-lyric,.typing-next-lyric') ||
        (node.matches('.typed,:is([data-bt-play-target~="typedText"],[data-battle-play-target~="typedText"])') && !node.textContent && r.removedNodes.length>0);
      queueStretch(nextLine);
    }
    function refreshNodes(){
      markBattleRows(root);
      const a=root.querySelector(':is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"]),.battle-typing-area');
      const v=root.querySelector(videoSelector);
      const b=root.querySelector('[data-bt-score-target~="scoreboardBody"]')?.closest('section')||root.querySelector(scoreboardSelector);
      if(a===area && video===v && b===board)return;
      clear();resize?.disconnect();stage=null;currentLine=null;
      if(video!==v){baseline=0;ratio=0;}
      area=a;video=v;board=b;remeasure=true;
      for(const n of [root,area,video,root.parentElement])if(n)resize?.observe(n);
    }
    function layout(){
      frame=0;
      if(dead || !root.isConnected)return;
      refreshNodes();
      if(!area && !video)return;
      const key=[prefs.sideLayout,prefs.fitBoard,prefs.expandLines,prefs.scale].join(':');
      if(key!==layoutKey){layoutKey=key;remeasure=true;}
      if(remeasure){clear();currentLine=null;stage=null;}
      const shown=video && !video.matches('.battle-play-video--hidden,.is-collapsed,.is-hidden,[hidden]') && video.getClientRects().length;
      if(!shown && !area?.getClientRects().length)return;
      if(remeasure || !baseline){
        const box=shown && video.getBoundingClientRect();
        const movie=shown && video.querySelector('iframe')?.getBoundingClientRect();
        const rect=movie?.width>100?movie:box;
        if(rect?.width>100){
          baseline=rect.width;
          ratio=rect.height/rect.width;
        } else if(!baseline)baseline=Math.min((area||video).parentElement.getBoundingClientRect().width||640,720);
        remeasure=false;
      }
      const visible=board && root.getAttribute('data-bt-score-scoreboard-mode-value')!=='none' && !board.hidden && !board.matches('.scoreboard-none,.is-hidden') &&
        (!area || (!board.contains(area) && !area.contains(board))) && board.getClientRects().length && getComputedStyle(board).visibility!=='hidden';
      const container=root.closest('.main') || root.closest('main') || root.parentElement || root;
      const bounds=container.getBoundingClientRect();
      const style=getComputedStyle(container);
      let left=Math.max(0,bounds.left)+(parseFloat(style.paddingLeft)||0);
      let right=Math.min(document.documentElement.clientWidth||window.innerWidth,bounds.right)-(parseFloat(style.paddingRight)||0);
      if(right-left<160)return;
      if(!marked.size && (prefs.sideLayout || prefs.expandLines)){
        for(const target of [video,area,board]){
          if(!target)continue;
          for(let n=target.parentElement;n && root.contains(n);n=n.parentElement){
            if(prefs.sideLayout && n!==root && video && area && n.contains(video) && n.contains(area) && (!board || !n.contains(board)))mark(n,'data-tt-stage-track');
            const css=getComputedStyle(n);
            if(/^(clip|hidden)$/.test(css.overflowX) && n.scrollHeight<=n.clientHeight+1)mark(n,'data-tt-stage-pass');
            if(n===root)break;
          }
        }
      }
      left=Math.ceil(left)+4;
      const nativeVideo=shown && !prefs.sideLayout ? video.getBoundingClientRect() : null;
      if(nativeVideo)left=nativeVideo.left;
      else if(!prefs.sideLayout && area && !stage)left=area.getBoundingClientRect().left;
      else if(!prefs.sideLayout && stage)left=stage.left;
      if(shown)noteStage(Math.floor(right-left)-4,baseline,ratio,root);
      const size=prefs.sideLayout
        ? stageGeometry(Math.floor(right-left)-4,baseline,prefs.scale,shown && visible)
        : {width:nativeVideo?.width || baseline,zoom:1,side:false};
      const align=(node,role,zoom)=>{
        mark(node,'data-tt-stage-'+role);
        set(node,'stage-w',size.width/zoom+'px');
        set(node,'stage-zoom',String(zoom));
        const shift=parseFloat(node.style.getPropertyValue('--tt-stage-x'))||0;
        const correction=left-node.getBoundingClientRect().left;
        if(Math.abs(correction)>.5)set(node,'stage-x',(shift+correction/zoom)+'px');
      };
      if(shown && prefs.sideLayout){
        if(ratio>.2 && ratio<1.4){
          set(video,'stage-h',Math.round(size.width*ratio)+'px');
          mark(video,'data-tt-stage-ratio');
        }
        align(video,'video',1);
      }
      const movieBox=shown ? video.getBoundingClientRect() : null;
      const playing=area && area.getClientRects().length;
      if(playing && (prefs.sideLayout || prefs.expandLines)){
        if(!area.hasAttribute('data-tt-stage-play') || Number(area.style.getPropertyValue('--tt-stage-zoom'))!==size.zoom ||
           !prefs.expandLines)align(area,'play',size.zoom);
        if(prefs.expandLines)mark(area,'data-tt-auto-width');
      }
      const playBox=playing ? area.getBoundingClientRect() : null;
      if(board){
        if(!size.side)board.removeAttribute('data-tt-stage-board');
        if(movieBox && visible && prefs.fitBoard){
          mark(board,'data-tt-board-height');
          set(board,'board-h',Math.max(1,movieBox.height)+'px');
        }else{
          board.removeAttribute('data-tt-board-height');
          if(size.side){
            const bottom=Math.max(movieBox.bottom,playBox?.bottom??movieBox.bottom);
            set(board,'board-h',Math.max(1,bottom-movieBox.top)+'px');
          }else board.style.removeProperty('--tt-board-h');
        }
      }
      if(size.side){
        mark(board,'data-tt-stage-board');
        set(board,'board-w',size.board+'px');
        const pos=board.getBoundingClientRect();
        const x=parseFloat(board.style.getPropertyValue('--tt-board-x'))||0;
        const y=parseFloat(board.style.getPropertyValue('--tt-board-y'))||0;
        const dx=movieBox.right+size.gap-pos.left,dy=movieBox.top-pos.top;
        if(Math.abs(dx)>.5)set(board,'board-x',x+dx+'px');
        if(Math.abs(dy)>.5)set(board,'board-y',y+dy+'px');
      }
      stage=null;
      if(!playBox)return;
      if(prefs.expandLines){
        let end=document.documentElement.clientWidth||window.innerWidth;
        if(visible){
          const box=board.getBoundingClientRect();
          if(box.top<playBox.bottom && box.bottom>playBox.top && box.left>left){
            end=Math.min(end,box.left-10);
          }
        }
        stage={left,size,limit:Math.max(size.width,Math.floor(end-left)-2)};
      }
      if(stretchFrame)cancelAnimationFrame(stretchFrame);
      stretch();
    }
    const parts=[videoSelector,scoreboardSelector,'[data-bt-play-target]','[data-bt-score-target~="scoreboardBody"]',':is([data-bt-play-target~="typingArea"],[data-battle-play-target~="typingArea"])','.battle-typing-area','.tt-battle-ghost','iframe'].join(',');
    function placeCheer(effect){
      if(!opt.alignCheer)return;
      const player=effect.closest('.battle-score-player');
      const score=player?.querySelector('.battle-score-value');
      if(!score)return;
      const distance=player.getBoundingClientRect().right-score.getBoundingClientRect().left;
      set(effect,'cheer-right',Math.max(0,distance+5)+'px');
    }
    const events=new MutationObserver(records=>{
      for(const r of records){
        lineMutation(r);
        if(r.type==='attributes'){
          if(r.target===video || r.target===board || r.target===area || r.target===document.body || r.target===root)measure();
          continue;
        }
        for(const n of r.addedNodes)if(n.nodeType===1 && n.matches('.battle-cheer-effect'))placeCheer(n);
        for(const node of [...r.addedNodes,...r.removedNodes]){
          if(node.nodeType===1 && (node.matches(parts)||node.querySelector(parts))){
            schedule(node.matches('iframe') || node===video || node===area);
            break;
          }
        }
      }
    });
    events.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden','data-bt-score-scoreboard-mode-value','data-bt-play-is-practice-mode-value']});
    events.observe(document.body,{attributes:true,attributeFilter:['class']});
    window.addEventListener('resize',measure);
    const refreshWords=()=>queueStretch();
    const wordEvents=['tp-set:loaded','tp-set:changed','typing--settings:loaded','typing--settings:changed','typing-settings:loaded','typing-settings:changed'];
    for(const event of wordEvents)root.addEventListener(event,refreshWords);
    document.addEventListener('tt-play-options',schedule);
    document.addEventListener('transitionend',sidebar);
    function sidebar(e){if(e.target.matches?.('.sidebar,.main'))measure();}
    schedule();
    return ()=>{
      dead=true;events.disconnect();resize?.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(stretchFrame);clear();
      window.removeEventListener('resize',measure);
      for(const event of wordEvents)root.removeEventListener(event,refreshWords);
      document.removeEventListener('tt-play-options',schedule);
      document.removeEventListener('transitionend',sidebar);
    };
  }

  const replayIDs = ['tp-replay','typing-replay','typing--replay',...soloGames];
  const lyricTargets = replayIDs.flatMap(id=>['currentLyric','nextLyric'].map(k=>'[data-'+id+'-target~="'+k+'"]')).join(',');
  const colorMap = [
    ['lyricColor','lyric_color','lyric'],['nextLyricColor','next_lyric_color','next-lyric'],
    ['typedColor','correct_color','typed'],['currentCharColor','next_char_color','current-char'],
    ['untypedColor','untyped_color','untyped']
  ];
  function renderRuby(node) {
    if (node.childElementCount) return;
    const source=node.textContent;
    if(!/<(?:ruby|rt|rb|rp|span)\b/i.test(source)) return;
    const template=document.createElement('template');
    template.innerHTML=source;
    const result=document.createDocumentFragment();
    const append=(input, target)=>{
      for(const child of input.childNodes) {
        if(child.nodeType===3){target.append(child.data);continue;}
        if(child.nodeType!==1)continue;
        const tag=child.localName;
        if(/^(script|style|iframe|svg|math|object|template)$/.test(tag))continue;
        let next=target;
        if(/^(ruby|rb|rt|rp)$/.test(tag))next=document.createElement(tag);
        if(tag==='span'){
          const names=[...child.classList].filter(x=>/^ls-\d+(?:-v\d+)?$/.test(x));
          if(names.length){
            next=document.createElement(tag);
            next.className=names.join(' ');
          }
        }
        if(next!==target)target.append(next);
        append(child,next);
      }
    };
    append(template.content,result);
    if(result.querySelector('ruby,rt,rb,rp,span'))node.replaceChildren(result);
  }

  let paletteRequest;
  function savedColors(){
    if(!paletteRequest)paletteRequest=(async()=>{
      let saved={};
      try { saved=JSON.parse(localStorage.getItem('typing_settings')||'{}') || {}; } catch {}
      try {
        const res=await fetch('/api/typing_settings',{credentials:'same-origin',headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}});
        if(res.ok){
          const payload=await res.json();
          const values=payload?.effect_settings, sound=payload?.input_settings;
          if(sound)for(const [name,key] of Object.entries({typeSound:'typing_sound',typeSoundVolume:'typing_volume',missSound:'miss_sound',missSoundVolume:'miss_volume'})){
            if(key in sound)saved[name]=sound[key];
          }
          if(values)for(const [name,key] of colorMap)if(key in values)saved[name]=values[key];
        }
      }catch{}
      return saved;
    })();
    return paletteRequest;
  }

  function renderReplay(root,id) {
    let disposed=false, revision=0;
    const isReplay=()=>id.endsWith('replay') || /\/play\/typing\/\d+\/replay\//.test(location.pathname) ||
      /^(true|1)$/.test(root.getAttribute('data-'+id+'-replay-mode-value')) || controller(root,id)?.replayModeValue===true;
    function paint(colors) {
      for(const [key,,css] of colorMap){
        const v=colors?.[key];
        const prop='--tt-replay-'+css;
        if(typeof v==='string' && /^(?:#[a-f\d]{3,4}|#[a-f\d]{6}|#[a-f\d]{8}|transparent)$/i.test(v)){
          root.style.setProperty(prop,v);
          root.setAttribute('data-tt-replay-'+css,'');
        } else {
          root.style.removeProperty(prop);
          root.removeAttribute('data-tt-replay-'+css);
        }
      }
    }
    async function syncColors(){
      const seq=++revision;
      if(!isReplay()){paint(null);return;}
      const ctl=controller(root,id)?.settingsController || ['tp-set','typing--settings','typing-settings'].map(k=>{
        const el=document.querySelector('[data-controller~="'+k+'"]');
        return el && controller(el,k);
      }).find(Boolean);
      const colors=ctl?.getSettings?.() || await savedColors();
      if(!disposed && root.isConnected && seq===revision)paint(colors);
    }
    let active=false;
    function sync(){
      const rows=[...root.querySelectorAll(lyricTargets)];
      const on=isReplay() && rows.some(row=>row.textContent.length>0);
      if(on){
        if(opt.ruby)for(const row of rows)renderRuby(row);
        if(opt.palette && !active)void syncColors();
      }else if(active && !isReplay())paint(null);
      active=on;
    }
    const listener=()=>{paletteRequest=null;if(opt.palette && active)void syncColors();};
    const events=['tp-set:changed','tp-set:loaded','typing--settings:changed','typing--settings:loaded','typing-settings:changed','typing-settings:loaded'];
    for(const e of events)document.addEventListener(e,listener);
    const watch=new MutationObserver(records=>{
      if(records.some(r=>r.type==='attributes'||(r.target.nodeType===1?r.target:r.target.parentElement)?.matches?.(lyricTargets) ||
        [...r.addedNodes].some(node=>node.nodeType===1 ? (node.matches(lyricTargets)||node.querySelector(lyricTargets)) :
          node.parentElement?.matches?.(lyricTargets))))sync();
    });
    watch.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-'+id+'-replay-mode-value']});
    sync();
    return ()=>{
      disposed=true;watch.disconnect();paint(null);
      for(const e of events)document.removeEventListener(e,listener);
    };
  }


  const soundKey='tt-line-tones-v1';
  const layoutOptions=[
    ['sideLayout','動画を左、スコアボードを右に配置'],
    ['fitBoard','スコアボードの高さを動画に合わせる'],
    ['expandLines','長いラインでプレイ枠を右に広げる']
  ];
  const cues=[['line','ライン開始音'],['finish','最終ライン終了音']];
  function preferences(value) {
    const scale=value?.scale;
    const p={replay:value?.replay===true,scale:Number.isFinite(scale)?Math.min(200,Math.max(50,Math.round(scale/10)*10)):100};
    for(const [key] of layoutOptions)p[key]=value?.[key]!==false;
    for(const [key] of cues){
      const vol=value?.[key+'Volume'];
      p[key+'Volume']=value?.[key]===false || !Number.isFinite(vol)?0:Math.min(100,Math.max(0,Math.round(vol)));
    }
    return p;
  }
  let prefs=preferences(GM_getValue(soundKey,{})), audio, resuming;
  const soundOn=()=>prefs.lineVolume>0 || prefs.finishVolume>0 || prefs.replay;
  function unlock(){
    try{
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return;
      if(!audio || audio.state==='closed')audio=new Audio();
      if(audio.state==='suspended' && !resuming){
        resuming=audio.resume().catch(()=>{}).finally(()=>{resuming=null;});
      }
    }catch{}
  }
  function tone(key,preview=false,amount) {
    const volume=amount??prefs[key+'Volume'];
    if(!volume)return;
    unlock();
    if(!audio || audio.state!=='running'){
      if(preview && resuming)resuming.then(()=>{if(audio.state==='running')tone(key,true,volume);});
      return;
    }
    const start=audio.currentTime+.004;
    const notes=key==='line'?[[880,0,.055]]:[[659.25,0,.085],[987.77,.088,.145]];
    for(const [hz,delay,len] of notes){
      const at=start+delay;
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(hz,at);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.28*(volume/100)**1.5,at+.005);
      gain.gain.exponentialRampToValueAtTime(.0001,at+len);
      osc.connect(gain);gain.connect(audio.destination);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(at);osc.stop(at+len+.005);
    }
  }
  TTA.previewTone=(key,amount)=>tone(key,true,amount);
  for(const e of ['pointerdown','keydown','touchend','click']){
    document.addEventListener(e,()=>{if(soundOn() && audio?.state!=='running')unlock();},{capture:true,passive:true});
  }

  const soundFields='[data-setting="typeSound"],[data-setting="typeSoundVolume"],[data-setting="missSoundVolume"],[data-setting="clearSound"]';
  const soundSection='[data-tp-set-target~="tabContent"] > section,fieldset,.settings-section,.setting-section,.settings-group,.setting-group';
  function syncFields() {
    for(const row of document.querySelectorAll('.tt-line-cue')){
      const volume=prefs[row.dataset.cue+'Volume'];
      row.querySelector('[type=range]').value=String(volume);
      const output=row.querySelector('.slider-val');
      if(output.textContent!==volume+'%')output.textContent=volume+'%';
      row.querySelector('button').disabled=!volume;
    }
    for(const sw of document.querySelectorAll('.tt-replay-switch')){
      sw.setAttribute('aria-checked',String(prefs.replay));
      sw.classList.toggle('on',prefs.replay);
    }
    for(const row of document.querySelectorAll('.tt-play-size')){
      for(const sw of row.querySelectorAll('[data-tt-layout]')){
        const enabled=prefs[sw.dataset.ttLayout];
        sw.setAttribute('aria-checked',String(enabled));
        sw.classList.toggle('on',enabled);
      }
      row.querySelector('.tt-layout-scale').setAttribute('aria-disabled',String(!prefs.sideLayout));
      const n=row.querySelector('.num-value');
      if(n.textContent!==prefs.scale+'%')n.textContent=prefs.scale+'%';
      row.querySelector('[data-step="-10"]').disabled=!prefs.sideLayout || prefs.scale<=50;
      row.querySelector('[data-step="10"]').disabled=!prefs.sideLayout || prefs.scale>=200;
    }
  }
  function saveSettings(){
    GM_setValue(soundKey,{...prefs});
    syncFields();
    document.dispatchEvent(new Event('tt-play-options'));
  }
  function item(tag,cls,label){
    const node=document.createElement(tag);
    node.className=cls;
    if(label)node.textContent=label;
    if(tag==='button')node.type='button';
    return node;
  }
  function mountSounds() {
    if(!opt.nativeOptions)return;
    const groups=new Set();
    for(const field of document.querySelectorAll(soundFields)){
      const group=field.closest(soundSection);
      if(group && group.closest('[data-tab="input"],[data-tab="input_settings"],[data-controller~="tp-set"],[data-controller~="typing--settings"],[data-controller~="typing-settings"],.settings-panel'))groups.add(group);
    }
    for(const group of groups){
      if(group.querySelector('.tt-line-cues'))continue;
      const block=item('div','tt-line-cues');
      block.setAttribute('data-turbo-temporary','');
      for(const [key,label] of cues){
        const row=item('div','setting-row tt-line-cue');
        row.dataset.cue=key;
        const name=item('span','setting-label',label);
        const controls=item('div','tt-tone-controls');
        const slider=item('input',''),out=item('span','slider-val');
        slider.type='range';slider.min='0';slider.max='100';slider.step='1';
        slider.setAttribute('aria-label',label+'の音量');
        const change=()=>{
          prefs[key+'Volume']=Number(slider.value);
          out.textContent=slider.value+'%';
          preview.disabled=Number(slider.value)===0;
        };
        slider.addEventListener('input',change);
        slider.addEventListener('change',()=>{change();saveSettings();});
        const preview=item('button','tt-tone-preview','試聴');
        preview.setAttribute('aria-label',label+'を試聴');
        preview.addEventListener('click',()=>tone(key,true));
        const wrap=item('div','setting-slider');
        wrap.append(slider,out);controls.append(preview,wrap);
        row.append(name,controls);block.append(row);
      }
      const row=item('div','setting-row tt-replay-option');
      const label='リプレイ再生時の効果音';
      const sw=item('button','toggle-switch tt-replay-switch');
      sw.setAttribute('role','switch');sw.setAttribute('aria-label',label);
      sw.addEventListener('click',()=>{
        prefs.replay=!prefs.replay;
        if(prefs.replay)unlock();
        saveSettings();
      });
      row.append(item('span','setting-label',label),sw);
      block.append(row,item('small','','ライン音は0%でオフ。標準リプレイでは打鍵音とライン音の設定を使います。対戦相手のリプレイは常に無音です。'));
      group.append(block);
    }
    for(const pane of document.querySelectorAll('[data-tp-set-target~="tabContent"][data-tab="other"],[data-typing--settings-target~="tabContent"][data-tab="other"],[data-typing-settings-target~="tabContent"][data-tab="other"],.settings-panel [data-tab="other"]')){
      if(pane.matches('button,a,[role="tab"]'))continue;
      if(pane.querySelector('.tt-play-size'))continue;
      const section=item('div','settings-section tt-play-size');
      section.setAttribute('data-turbo-temporary','');
      const row=item('div','setting-row tt-layout-scale');
      const controls=item('div','num-stepper');
      for(const step of [-10,10]){
        const btn=item('button','',step<0?'−':'+');
        btn.dataset.step=String(step);
        btn.setAttribute('aria-label',step<0?'対戦表示を縮小':'対戦表示を拡大');
        btn.addEventListener('click',()=>{
          prefs.scale=Math.min(200,Math.max(50,prefs.scale+step));
          saveSettings();
        });
        if(step===10)controls.append(item('span','num-value'));
        controls.append(btn);
      }
      row.append(item('span','setting-label','動画・プレイ枠の倍率'),controls);
      section.append(item('div','settings-section-title','オンライン対戦'));
      for(const [key,label] of layoutOptions){
        const line=item('div','setting-row tt-layout-option');
        const toggle=item('button','toggle-switch');
        toggle.dataset.ttLayout=key;
        toggle.setAttribute('role','switch');
        toggle.setAttribute('aria-label',label);
        toggle.addEventListener('click',()=>{
          prefs[key]=!prefs[key];
          saveSettings();
        });
        line.append(item('span','setting-label',label),toggle);
        section.append(line);
        if(key==='sideLayout')section.append(row);
      }
      section.append(item('small','tt-layout-hint','倍率は左右の配置がオンのときに適用します。プレイ枠はスコアボードと重ならない範囲で広がります。'));
      const font=pane.querySelector('.tt-roma-font-options');
      if(font)font.after(section);else pane.append(section);
    }
    syncFields();
  }
  GM_addValueChangeListener(soundKey,(_key,_old,value,remote)=>{
    if(remote){prefs=preferences(value);syncFields();document.dispatchEvent(new Event('tt-play-options'));}
  });

  function cueTracker(battle,emit){
    let chart, last=-1, previous=-1, finalPlayed=false, endTime=Infinity, playing=false;
    function reset(){previous=-1; finalPlayed=false;playing=false;}
    return function update(c,practice=c?.practiceMode,soloState=c?.stateValue){
      const state=battle?c?.gameState:soloState;
      if(!c || c.replayModeValue ||
         (battle ? ((c.isSpectatorValue||c.isWaitingPlayerValue) && !c.isPracticeModeValue) : !practice)){
        reset();return false;
      }
      if(state==='paused')return false;
      const data=c.lyricsData;
      if(!data?.typingArray || !data.lyricsArray || (state!=='playing' && state!=='finished')){
        reset();return false;
      }
      if(chart!==data){
        reset();chart=data;last=-1;
        for(let i=0;i<data.lyricsArray.length;i++){
          if(data.lyricsArray[i]?.[1]==='end')break;
          if(data.typingArray[i]?.length)last=i;
        }
        const t=Number(data.lyricsArray[last+1]?.[0] ?? data.movieTotalTime);
        endTime=Number.isFinite(t) && t>0 ? t : Infinity;
      }
      const idx=Number(c.count)-1;
      if(last<0 || !Number.isInteger(idx) || idx<0){reset();return state==='playing';}
      const now=Number(c._lineProgressTime ?? c.headTime ?? c.currentTime);
      const finish=()=>{if(!finalPlayed){finalPlayed=true;emit('finish');}};
      if(state==='finished'){
        if(playing && previous===last && (c.completed || now>=endTime || idx>last))finish();
        reset();return false;
      }
      if(idx<previous){finalPlayed=false;previous=-1;}
      if(previous===last && idx>last)finish();
      if(idx!==previous && idx<=last && data.typingArray[idx]?.length)emit('line');
      previous=idx;
      playing=true;
      if(idx===last && (c.completed===true || (now>=endTime && !c._practiceLinePaused)))finish();
      return true;
    };
  }
  function replayAudio(root){
    let log,lyrics,last=-1,previous=-1,cursor=0,finished=false,time=-1,started=false;
    let saved;
    function keySound(c,key) {
      if(key==='missType'?!opt.replayMiss:!opt.replayKey)return;
      const settings=c.settingsController?.getSettings?.() || saved || {};
      const miss=key==='missType';
      if(settings[miss?'missSound':'typeSound']===false)return;
      const volume=Math.max(0,Math.min(100,Number(settings[miss?'missSoundVolume':'typeSoundVolume']??70)));
      if(!volume)return;
      const player=c.soundController;
      if(player?.buffers?.[key] && player.audioContext){
        player.play(key,{volume});return;
      }
      unlock();
      if(audio?.state!=='running')return;
      const start=audio.currentTime;
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type=miss?'triangle':'sine';
      osc.frequency.setValueAtTime(miss?260:1550,start);
      osc.frequency.exponentialRampToValueAtTime(miss?110:670,start+.024);
      gain.gain.setValueAtTime(.16*volume/100,start);
      gain.gain.exponentialRampToValueAtTime(.0001,start+(miss ? .075 : .028));
      osc.connect(gain);gain.connect(audio.destination);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(start);osc.stop(start+.08);
    }
    function reset(){
      previous=-1;cursor=0;finished=false;time=-1;started=false;
    }
    function sample(c,inline){
      if(!prefs.replay || !c || root.closest(':is([data-controller~="bt-play"],[data-controller~="battle-play"]),.tt-ghost-hud') ||
          (inline && (c.activeValue===false || c._videoError))){reset();return false;}
      const engine=inline?null:c._replayEngine;
      const rows=inline?c.typingLog:engine?.typingLog;
      const lines=inline?c.lyrics:engine?.lyrics;
      if(!lines?.length || !rows?.length){reset();return false;}
      const done=inline?c._summaryShown:c.stateValue==='finished';
      const running=inline?(c._rafId!=null || c.player?.getPlayerState?.()===1):c.stateValue==='playing';
      if(log!==rows || lyrics!==lines){
        log=rows;lyrics=lines;reset();
        last=-1;
        for(let i=0;i<lines.length;i++){
          if(c.lyricsData?.typingArray?.[i]?.length || lines[i]?.kana?.trim())last=i;
        }
        if(last<0)for(const entry of rows)if(Number.isInteger(+entry[3]))last=Math.max(last,+entry[3]);
        if(!c.settingsController)void savedColors().then(value=>{saved=value;});
      }
      if(!running && !done){
        if(!inline && c.stateValue!=='paused')reset();
        return false;
      }
      if(done && !started)return false;
      const idx=Number(inline?c.currentLineIndex:engine?.lineIndex);
      const at=Number(inline?c.player?.getCurrentTime?.():engine?._lastProcessedTime);
      const size=Number(inline?c.logPointer:engine?._logPointer);
      if(!Number.isInteger(size)||size<0||size>rows.length)return running;
      const jump=size<cursor || size-cursor>10 || (time>=0 && (at<time-.1 || at>time+.7));
      const changed=idx!==previous;
      if(jump || idx<previous)finished=false;
      const finish=()=>{if(!finished){finished=true;if(opt.replayCues)tone('finish');}};
      if(!document.hidden && !jump){
        if(idx>last && previous===last)finish();
        if(changed && idx>=0 && idx<=last && (lines[idx]?.kana?.trim() || c.lyricsData?.typingArray?.[idx]?.length || idx===last))if(opt.replayCues)tone('line');
        for(let i=cursor;i<size;i++){
          const row=rows[i];
          if(at-Number(row[0])>.18)continue;
          const correct=row.length>=6?Number(row[5])===1:Number(row[2])>=Number(rows[i-1]?.[2]||0);
          keySound(c,correct?'keyType':'missType');
          if(Number(row[3])===last && Number(row[4])===1)finish();
        }
        if(done && last>=0 && idx===last)finish();
      }
      previous=idx;cursor=size;time=at;started=!done;
      return running && !done;
    }
    return {sample,reset};
  }
  function watchSound(root,id) {
    const battle=isBattle(id), inline=id.endsWith('replay');
    const tracker=cueTracker(battle,tone);
    const replay=battle?null:replayAudio(root);
    const target=name=>root.querySelector('[data-'+id+'-target~="'+name+'"]');
    const currentState=()=>root.getAttribute('data-'+id+'-state-value');
    const replayPage=()=>inline || /\/play\/typing\/\d+\/replay\//.test(location.pathname) ||
      /^(true|1)$/.test(root.getAttribute('data-'+id+'-replay-mode-value'));
    const visible=node=>node && !node.hidden && !node.classList.contains('is-hidden') && node.getClientRects().length>0;
    let frame,wait,stopped=false,fallback='',lastShown=false,finalDone=false;
    function clearFallback(){fallback='';lastShown=finalDone=false;}
    function practice(c){
      return !!(c?.practiceMode || c?.practiceModeValue || target('practiceToggle')?.checked || visible(target('practiceIndicator')));
    }
    function domLine(state){
      if(state==='paused')return;
      if(state!=='playing' && state!=='finished'){clearFallback();return;}
      const row=target('typingMain');
      const count=target('remainingLines')?.textContent?.trim();
      const current=target('currentChar')?.textContent||'';
      const rest=target('untypedText')?.textContent||'';
      const typed=target('typedText')?.textContent||'';
      const line=[count,target('currentLyric')?.textContent,target('nextLyric')?.textContent].join('|');
      const playable=!!(current || rest);
      if(lastShown && !finalDone && (state==='finished' || (fallback && fallback!==line && !playable) ||
          row?.classList.contains('line-cleared') || (!playable && typed))){
        finalDone=true;tone('finish');
      }
      if(state==='finished'){clearFallback();return;}
      if(playable && fallback!==line){
        fallback=line;lastShown=count==='1';finalDone=false;tone('line');
      }
    }
    function check(){
      const c=controller(root,id);
      if(!battle && (inline || c?.replayModeValue || replayPage())){
        tracker(null);clearFallback();
        return replay.sample(c,inline);
      }
      if(battle ? !opt.battleCues : !opt.practiceCues)return false;
      if(!prefs.lineVolume && !prefs.finishVolume){tracker(null);clearFallback();return false;}
      if(battle)return tracker(c);
      const state=c?.stateValue || currentState() || (visible(target('playArea'))?'playing':'idle');
      if(!practice(c)){
        clearFallback();tracker(null);return false;
      }
      if(c?.lyricsData?.typingArray?.length && c.lyricsData.lyricsArray?.length && Number.isInteger(c.count)){
        clearFallback();
        return tracker(c,true,state);
      }
      domLine(state);
      return state==='playing';
    }
    function tick(){
      frame=wait=0;
      if(stopped || !root.isConnected)return;
      let active=false;
      try {
        if(soundOn())active=check();
        else {tracker(null);replay?.reset();clearFallback();}
      }catch{}
      if(active && !document.hidden)frame=requestAnimationFrame(tick);
      else if(soundOn())wait=setTimeout(tick,active?80:150);
    }
    function wake(){
      if(stopped || frame)return;
      clearTimeout(wait);frame=requestAnimationFrame(tick);
    }
    const stateObserver=new MutationObserver(wake);
    stateObserver.observe(root,{attributes:true,attributeFilter:['data-'+id+'-state-value','data-'+id+'-active-value','data-'+id+'-is-practice-mode-value']});
    document.addEventListener('tt-play-options',wake);
    root.addEventListener('click',wake,true);
    document.addEventListener('visibilitychange',wake);
    tick();
    return ()=>{
      stopped=true;cancelAnimationFrame(frame);clearTimeout(wait);stateObserver.disconnect();
      document.removeEventListener('tt-play-options',wake);root.removeEventListener('click',wake,true);
      document.removeEventListener('visibilitychange',wake);
    };
  }

  const waitingRooms=['bt-room','v-room','battle-room','vocabulary-battle-room'];
  const roomRoots=waitingRooms.map(id=>'[data-controller~="'+id+'"]').join(',');
  function watchSoloRoom(root,id){
    const path=id==='battle-room'||id==='bt-room'||location.pathname.startsWith('/battle/')?'/battle/':'/vocabulary_battle/';
    const target=name=>'[data-'+id+'-target~="'+name+'"]';
    const panel=item('div','tt-solo-hold');
    panel.setAttribute('data-turbo-temporary','');
    const row=item('div','setting-row');
    const title='一人のときにルームを維持';
    const btn=item('button','toggle-switch');
    btn.setAttribute('role','switch');btn.setAttribute('aria-label',title);
    const note=item('small','');
    row.append(item('span','setting-label',title),btn);
    panel.append(row,note);
    let binding=null,enabled=false,key='',ended=false;
    function host(c){
      return !!c && root.isConnected && !ended && c.isMasterValue===true &&
        Number(c.currentUserValue)>0 && String(c.currentUserValue)===String(c.ownerUserIdValue) &&
        c.roomStatusValue==='waiting' && location.pathname.replace(/\/$/,'')===path+c.roomIdValue;
    }
    function alone(c){
      if(!host(c) || c.players?.length!==1 || c.spectators?.length!==0)return false;
      const player=c.players[0];
      return player?.role==='player' && String(player.user_id)===String(c.currentUserValue) &&
        (!c.currentPlayerIdValue || String(player.id)===String(c.currentPlayerIdValue));
    }
    function detach(){
      if(!binding)return;
      const {sub,wrapper,original,own}=binding;
      if(sub.perform===wrapper){
        if(own)sub.perform=original;
        else delete sub.perform;
      }
      binding=null;
    }
    function bind(c){
      const sub=c.subscription;
      if(binding && (binding.sub!==sub || binding.c!==c || !enabled))detach();
      if(!enabled || !sub || binding || typeof sub.perform!=='function')return;
      const original=sub.perform,own=Object.prototype.hasOwnProperty.call(sub,'perform');
      const wrapper=function(...args){
        if(args[0]==='heartbeat' && args[1]?.active===false && enabled && binding?.sub===sub &&
           c.subscription===sub && alone(c))args[1]={...args[1],active:true};
        return Reflect.apply(original,this,args);
      };
      try{
        sub.perform=wrapper;
        if(sub.perform===wrapper)binding={sub,wrapper,original,own,c};
      }catch{}
    }
    function sync(){
      const c=controller(root,id);
      if(!host(c)){detach();panel.remove();return;}
      const next='tt-solo-room-hold-v1:'+c.currentUserValue;
      if(key!==next){key=next;enabled=GM_getValue(key,false)===true;}
      const settings=root.querySelector(target('settingsSection'))||root.querySelector(target('settingGameModeDisplay'))?.closest('section');
      const list=root.querySelector(target('playerList'));
      if(settings){
        if(panel.parentElement!==settings)settings.append(panel);
      }else if(list && list.nextElementSibling!==panel)list.after(panel);
      bind(c);
      btn.classList.toggle('on',enabled);
      btn.setAttribute('aria-checked',String(enabled));
      const status=!enabled?'オフ':!binding?'通信の接続待ち':alone(c)?'維持中':'一人になるまで停止中';
      const text=status+'：ホスト一人で待機中のみ、離席時も在席として通知します。参加者・観戦者がいる間は通常どおりです。';
      if(note.textContent!==text)note.textContent=text;
    }
    btn.addEventListener('click',()=>{
      if(!key || !host(controller(root,id)))return;
      enabled=!enabled;
      GM_setValue(key,enabled);
      sync();
    });
    const timer=setInterval(sync,2000);
    sync();
    return ()=>{ended=true;clearInterval(timer);detach();panel.remove();};
  }


  const live = new Map();
  const roots = [...replayIDs,...battleGames].map(id=>'[data-controller~="'+id+'"]').join(',');
  const watchFor = [roots,roomRoots,soundFields,'.tt-line-cues','.tt-play-size','[data-tab="other"]'].join(',');
  function controller(node,id){
    const page=typeof unsafeWindow!=='undefined'?unsafeWindow:window;
    try{return page.Stimulus?.getControllerForElementAndIdentifier(node,id);}catch{return null;}
  }
  let refreshFrame=0, suspended=false;
  function refresh(){
    refreshFrame=0;
    if(suspended || !document.body)return;
    const active=new Set();
    function track(node,kind,create){
      active.add(node);
      const old=live.get(node);
      if(old?.kind===kind)return;
      old?.dispose();
      live.set(node,{kind,dispose:create()});
    }
    if(opt.hold)for(const root of document.querySelectorAll(roomRoots)){
      const id=waitingRooms.find(key=>root.matches('[data-controller~="'+key+'"]'));
      track(root,id,()=>watchSoloRoom(root,id));
    }
    for(const root of document.querySelectorAll(roots)){
      const id=[...battleGames,...replayIDs].find(name=>root.matches('[data-controller~="'+name+'"]'));
      track(root,id,()=>{
        const stopNext=watchNext(root);
        const stopSound=watchSound(root,id);
        const stopLayout=isBattle(id) ? watchBattle(root) : null;
        const stopReplay=isBattle(id) || (!opt.ruby && !opt.palette) ? null : renderReplay(root,id);
        return ()=>{stopNext();stopSound();stopLayout?.();stopReplay?.();};
      });
    }
    for(const [node,item] of live){
      if(active.has(node))continue;
      item.dispose();live.delete(node);
    }
    mountSounds();
  }
  function queue(){
    if(!suspended && !refreshFrame)refreshFrame=requestAnimationFrame(refresh);
  }
  const observer=new MutationObserver(changes=>{
    for(const r of changes){
      if(r.type==='attributes' || [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1 && (n.matches(watchFor)||n.querySelector(watchFor))))return queue();
    }
  });
  function resume(){
    suspended=false;
    observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-controller','data-bt-play-target','data-battle-play-target','data-tp-set-target','data-setting']});
    queue();
  }
  function stop(){
    suspended=true;observer.disconnect();cancelAnimationFrame(refreshFrame);refreshFrame=0;
    for(const item of live.values())item.dispose();
    live.clear();paletteRequest=null;
  }
  document.addEventListener('turbo:before-cache',stop);
  for(const event of ['turbo:render','turbo:load'])document.addEventListener(event,resume);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',resume);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resume,{once:true});
  else resume();

})();

})();

import { invitePanel, setupInvites } from "./exam-admin.js";

        import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
        import { getFirestore, doc, serverTimestamp, collection, query, orderBy, limit, onSnapshot, setDoc, addDoc, updateDoc, deleteDoc, arrayUnion, increment } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
        import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import { DEFAULT_LIQUID_BLUR, DEFAULT_LIQUID_TRANSPARENCY, MIN_LIQUID_BLUR, MAX_LIQUID_BLUR, MIN_LIQUID_TRANSPARENCY, normalizeLiquidBlur, normalizeLiquidTransparency, liquidTint, liquidBlur } from "./liquid-appearance.js";
import { hasPracticeValidator, validatePracticeCode, validateFinalPrepCode } from "./practice-validation.js";
import { syncLiquidColorPicker } from "./liquid-color-picker.js";

let OFFICIAL_COURSE_EXAMS = [];
let WEEKLY_QUIZ_QUESTIONS = {};
let FINAL_PREP_TASKS = [];
let FINAL_PREP_QUESTIONS = [];
let BUG_HUNT = {};
let FLASHCARDS = {};
let PRACTICE_TASKS = {};
let COURSE_LESSONS = [];
let licenseVerified = false;
let contentLoading = false;
const weekEnterAnimations = new Set();
let pendingWeekChange = null;
let demoMode = false;
const DEMO_WEEK_ID = "w1-2";
let cloudExamCourses = null;
let storedLicenseVerificationId = 0;

/* From Uiverse.io by david-mohseni - https://uiverse.io/david-mohseni/yellow-cat-24
   MIT License, Copyright (c) david-mohseni (David Mohseni) */
function buildUiverseCatLoaderHtml(extraClass = "") {
    return `<div class="uiverse-cat-loader${extraClass ? ` ${extraClass}` : ""}" aria-hidden="true">` +
        `<div class="ucl-bar1"></div><div class="ucl-bar2"></div><div class="ucl-bar3"></div><div class="ucl-bar4"></div>` +
        `<div class="ucl-bar5"></div><div class="ucl-bar6"></div><div class="ucl-bar7"></div><div class="ucl-bar8"></div>` +
        `<div class="ucl-bar9"></div><div class="ucl-bar10"></div><div class="ucl-bar11"></div><div class="ucl-bar12"></div>` +
        `</div>`;
}

function buildContentLoadingCardHtml(title, subtitle = "Lisans doğrulanıyor ve güncel ders notları hazırlanıyor.", wrapperClass = "liquid-glass rounded-3xl p-8 sm:p-10") {
    return `<div class="${wrapperClass} flex flex-col items-center justify-center text-center gap-4" role="status" aria-live="polite">` +
        buildUiverseCatLoaderHtml() +
        `<div class="space-y-1">` +
            `<div class="text-sm sm:text-base font-semibold t-primary">${title}</div>` +
            `<p class="text-xs t-muted">${subtitle}</p>` +
        `</div>` +
    `</div>`;
}

(()=>{var _1=Object.create;var cc=Object.defineProperty;var B1=Object.getOwnPropertyDescriptor;var O1=Object.getOwnPropertyNames;var U1=Object.getPrototypeOf,N1=Object.prototype.hasOwnProperty;var G1=(e,t,n)=>t in e?cc(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var za=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}};var k1=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let l of O1(t))!N1.call(e,l)&&l!==n&&cc(e,l,{get:()=>t[l],enumerable:!(a=B1(t,l))||a.enumerable});return e};var Fn=(e,t,n)=>(n=e!=null?_1(U1(e)):{},k1(t||!e||!e.__esModule?cc(n,"default",{value:e,enumerable:!0}):n,e));var Dt=(e,t,n)=>G1(e,typeof t!="symbol"?t+"":t,n);var Xh=za(Mt=>{"use strict";/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */function mc(e,t){var n=e.length;e.push(t);e:for(;0<n;){var a=n-1>>>1,l=e[a];if(0<mr(l,t))e[a]=t,e[n]=l,n=a;else break e}}function La(e){return e.length===0?null:e[0]}function gr(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;e:for(var a=0,l=e.length,i=l>>>1;a<i;){var o=2*(a+1)-1,u=e[o],r=o+1,s=e[r];if(0>mr(u,n))r<l&&0>mr(s,u)?(e[a]=s,e[r]=n,a=r):(e[a]=u,e[o]=n,a=o);else if(r<l&&0>mr(s,n))e[a]=s,e[r]=n,a=r;else break e}}return t}function mr(e,t){var n=e.sortIndex-t.sortIndex;return n!==0?n:e.id-t.id}Mt.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(Dh=performance,Mt.unstable_now=function(){return Dh.now()}):(fc=Date,_h=fc.now(),Mt.unstable_now=function(){return fc.now()-_h});var Dh,fc,_h,Ia=[],Ll=[],H1=1,na=null,pn=3,pc=!1,tu=!1,nu=!1,gc=!1,Uh=typeof setTimeout=="function"?setTimeout:null,Nh=typeof clearTimeout=="function"?clearTimeout:null,Bh=typeof setImmediate<"u"?setImmediate:null;function pr(e){for(var t=La(Ll);t!==null;){if(t.callback===null)gr(Ll);else if(t.startTime<=e)gr(Ll),t.sortIndex=t.expirationTime,mc(Ia,t);else break;t=La(Ll)}}function bc(e){if(nu=!1,pr(e),!tu)if(La(Ia)!==null)tu=!0,ji||(ji=!0,Vi());else{var t=La(Ll);t!==null&&vc(bc,t.startTime-e)}}var ji=!1,au=-1,Gh=5,kh=-1;function Hh(){return gc?!0:!(Mt.unstable_now()-kh<Gh)}function dc(){if(gc=!1,ji){var e=Mt.unstable_now();kh=e;var t=!0;try{e:{tu=!1,nu&&(nu=!1,Nh(au),au=-1),pc=!0;var n=pn;try{t:{for(pr(e),na=La(Ia);na!==null&&!(na.expirationTime>e&&Hh());){var a=na.callback;if(typeof a=="function"){na.callback=null,pn=na.priorityLevel;var l=a(na.expirationTime<=e);if(e=Mt.unstable_now(),typeof l=="function"){na.callback=l,pr(e),t=!0;break t}na===La(Ia)&&gr(Ia),pr(e)}else gr(Ia);na=La(Ia)}if(na!==null)t=!0;else{var i=La(Ll);i!==null&&vc(bc,i.startTime-e),t=!1}}break e}finally{na=null,pn=n,pc=!1}t=void 0}}finally{t?Vi():ji=!1}}}var Vi;typeof Bh=="function"?Vi=function(){Bh(dc)}:typeof MessageChannel<"u"?(hc=new MessageChannel,Oh=hc.port2,hc.port1.onmessage=dc,Vi=function(){Oh.postMessage(null)}):Vi=function(){Uh(dc,0)};var hc,Oh;function vc(e,t){au=Uh(function(){e(Mt.unstable_now())},t)}Mt.unstable_IdlePriority=5;Mt.unstable_ImmediatePriority=1;Mt.unstable_LowPriority=4;Mt.unstable_NormalPriority=3;Mt.unstable_Profiling=null;Mt.unstable_UserBlockingPriority=2;Mt.unstable_cancelCallback=function(e){e.callback=null};Mt.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Gh=0<e?Math.floor(1e3/e):5};Mt.unstable_getCurrentPriorityLevel=function(){return pn};Mt.unstable_next=function(e){switch(pn){case 1:case 2:case 3:var t=3;break;default:t=pn}var n=pn;pn=t;try{return e()}finally{pn=n}};Mt.unstable_requestPaint=function(){gc=!0};Mt.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=pn;pn=e;try{return t()}finally{pn=n}};Mt.unstable_scheduleCallback=function(e,t,n){var a=Mt.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?a+n:a):n=a,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5e3}return l=n+l,e={id:H1++,callback:t,priorityLevel:e,startTime:n,expirationTime:l,sortIndex:-1},n>a?(e.sortIndex=n,mc(Ll,e),La(Ia)===null&&e===La(Ll)&&(nu?(Nh(au),au=-1):nu=!0,vc(bc,n-a))):(e.sortIndex=l,mc(Ia,e),tu||pc||(tu=!0,ji||(ji=!0,Vi()))),e};Mt.unstable_shouldYield=Hh;Mt.unstable_wrapCallback=function(e){var t=pn;return function(){var n=pn;pn=t;try{return e.apply(this,arguments)}finally{pn=n}}}});var Fh=za((kS,qh)=>{"use strict";qh.exports=Xh()});var Ih=za(Ce=>{"use strict";/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Sc=Symbol.for("react.transitional.element"),X1=Symbol.for("react.portal"),q1=Symbol.for("react.fragment"),F1=Symbol.for("react.strict_mode"),Y1=Symbol.for("react.profiler"),V1=Symbol.for("react.consumer"),j1=Symbol.for("react.context"),Q1=Symbol.for("react.forward_ref"),W1=Symbol.for("react.suspense"),K1=Symbol.for("react.memo"),Wh=Symbol.for("react.lazy"),Z1=Symbol.for("react.activity"),Yh=Symbol.iterator;function $1(e){return e===null||typeof e!="object"?null:(e=Yh&&e[Yh]||e["@@iterator"],typeof e=="function"?e:null)}var Kh={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Zh=Object.assign,$h={};function Wi(e,t,n){this.props=e,this.context=t,this.refs=$h,this.updater=n||Kh}Wi.prototype.isReactComponent={};Wi.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};Wi.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Jh(){}Jh.prototype=Wi.prototype;function wc(e,t,n){this.props=e,this.context=t,this.refs=$h,this.updater=n||Kh}var Ec=wc.prototype=new Jh;Ec.constructor=wc;Zh(Ec,Wi.prototype);Ec.isPureReactComponent=!0;var Vh=Array.isArray;function xc(){}var vt={H:null,A:null,T:null,S:null},Ph=Object.prototype.hasOwnProperty;function Mc(e,t,n){var a=n.ref;return{$$typeof:Sc,type:e,key:t,ref:a!==void 0?a:null,props:n}}function J1(e,t){return Mc(e.type,t,e.props)}function Tc(e){return typeof e=="object"&&e!==null&&e.$$typeof===Sc}function P1(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(n){return t[n]})}var jh=/\/+/g;function yc(e,t){return typeof e=="object"&&e!==null&&e.key!=null?P1(""+e.key):t.toString(36)}function I1(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(xc,xc):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function Qi(e,t,n,a,l){var i=typeof e;(i==="undefined"||i==="boolean")&&(e=null);var o=!1;if(e===null)o=!0;else switch(i){case"bigint":case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case Sc:case X1:o=!0;break;case Wh:return o=e._init,Qi(o(e._payload),t,n,a,l)}}if(o)return l=l(e),o=a===""?"."+yc(e,0):a,Vh(l)?(n="",o!=null&&(n=o.replace(jh,"$&/")+"/"),Qi(l,t,n,"",function(s){return s})):l!=null&&(Tc(l)&&(l=J1(l,n+(l.key==null||e&&e.key===l.key?"":(""+l.key).replace(jh,"$&/")+"/")+o)),t.push(l)),1;o=0;var u=a===""?".":a+":";if(Vh(e))for(var r=0;r<e.length;r++)a=e[r],i=u+yc(a,r),o+=Qi(a,t,n,i,l);else if(r=$1(e),typeof r=="function")for(e=r.call(e),r=0;!(a=e.next()).done;)a=a.value,i=u+yc(a,r++),o+=Qi(a,t,n,i,l);else if(i==="object"){if(typeof e.then=="function")return Qi(I1(e),t,n,a,l);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return o}function br(e,t,n){if(e==null)return e;var a=[],l=0;return Qi(e,a,"","",function(i){return t.call(n,i,l++)}),a}function ev(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(n){(e._status===0||e._status===-1)&&(e._status=1,e._result=n)},function(n){(e._status===0||e._status===-1)&&(e._status=2,e._result=n)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var Qh=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},tv={map:br,forEach:function(e,t,n){br(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return br(e,function(){t++}),t},toArray:function(e){return br(e,function(t){return t})||[]},only:function(e){if(!Tc(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};Ce.Activity=Z1;Ce.Children=tv;Ce.Component=Wi;Ce.Fragment=q1;Ce.Profiler=Y1;Ce.PureComponent=wc;Ce.StrictMode=F1;Ce.Suspense=W1;Ce.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=vt;Ce.__COMPILER_RUNTIME={__proto__:null,c:function(e){return vt.H.useMemoCache(e)}};Ce.cache=function(e){return function(){return e.apply(null,arguments)}};Ce.cacheSignal=function(){return null};Ce.cloneElement=function(e,t,n){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var a=Zh({},e.props),l=e.key;if(t!=null)for(i in t.key!==void 0&&(l=""+t.key),t)!Ph.call(t,i)||i==="key"||i==="__self"||i==="__source"||i==="ref"&&t.ref===void 0||(a[i]=t[i]);var i=arguments.length-2;if(i===1)a.children=n;else if(1<i){for(var o=Array(i),u=0;u<i;u++)o[u]=arguments[u+2];a.children=o}return Mc(e.type,l,a)};Ce.createContext=function(e){return e={$$typeof:j1,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:V1,_context:e},e};Ce.createElement=function(e,t,n){var a,l={},i=null;if(t!=null)for(a in t.key!==void 0&&(i=""+t.key),t)Ph.call(t,a)&&a!=="key"&&a!=="__self"&&a!=="__source"&&(l[a]=t[a]);var o=arguments.length-2;if(o===1)l.children=n;else if(1<o){for(var u=Array(o),r=0;r<o;r++)u[r]=arguments[r+2];l.children=u}if(e&&e.defaultProps)for(a in o=e.defaultProps,o)l[a]===void 0&&(l[a]=o[a]);return Mc(e,i,l)};Ce.createRef=function(){return{current:null}};Ce.forwardRef=function(e){return{$$typeof:Q1,render:e}};Ce.isValidElement=Tc;Ce.lazy=function(e){return{$$typeof:Wh,_payload:{_status:-1,_result:e},_init:ev}};Ce.memo=function(e,t){return{$$typeof:K1,type:e,compare:t===void 0?null:t}};Ce.startTransition=function(e){var t=vt.T,n={};vt.T=n;try{var a=e(),l=vt.S;l!==null&&l(n,a),typeof a=="object"&&a!==null&&typeof a.then=="function"&&a.then(xc,Qh)}catch(i){Qh(i)}finally{t!==null&&n.types!==null&&(t.types=n.types),vt.T=t}};Ce.unstable_useCacheRefresh=function(){return vt.H.useCacheRefresh()};Ce.use=function(e){return vt.H.use(e)};Ce.useActionState=function(e,t,n){return vt.H.useActionState(e,t,n)};Ce.useCallback=function(e,t){return vt.H.useCallback(e,t)};Ce.useContext=function(e){return vt.H.useContext(e)};Ce.useDebugValue=function(){};Ce.useDeferredValue=function(e,t){return vt.H.useDeferredValue(e,t)};Ce.useEffect=function(e,t){return vt.H.useEffect(e,t)};Ce.useEffectEvent=function(e){return vt.H.useEffectEvent(e)};Ce.useId=function(){return vt.H.useId()};Ce.useImperativeHandle=function(e,t,n){return vt.H.useImperativeHandle(e,t,n)};Ce.useInsertionEffect=function(e,t){return vt.H.useInsertionEffect(e,t)};Ce.useLayoutEffect=function(e,t){return vt.H.useLayoutEffect(e,t)};Ce.useMemo=function(e,t){return vt.H.useMemo(e,t)};Ce.useOptimistic=function(e,t){return vt.H.useOptimistic(e,t)};Ce.useReducer=function(e,t,n){return vt.H.useReducer(e,t,n)};Ce.useRef=function(e){return vt.H.useRef(e)};Ce.useState=function(e){return vt.H.useState(e)};Ce.useSyncExternalStore=function(e,t,n){return vt.H.useSyncExternalStore(e,t,n)};Ce.useTransition=function(){return vt.H.useTransition()};Ce.version="19.2.8"});var si=za((XS,e0)=>{"use strict";e0.exports=Ih()});var n0=za(An=>{"use strict";/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var nv=si();function t0(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Dl(){}var Rn={d:{f:Dl,r:function(){throw Error(t0(522))},D:Dl,C:Dl,L:Dl,m:Dl,X:Dl,S:Dl,M:Dl},p:0,findDOMNode:null},av=Symbol.for("react.portal");function lv(e,t,n){var a=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:av,key:a==null?null:""+a,children:e,containerInfo:t,implementation:n}}var lu=nv.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function vr(e,t){if(e==="font")return"";if(typeof t=="string")return t==="use-credentials"?t:""}An.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Rn;An.createPortal=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(t0(299));return lv(e,t,null,n)};An.flushSync=function(e){var t=lu.T,n=Rn.p;try{if(lu.T=null,Rn.p=2,e)return e()}finally{lu.T=t,Rn.p=n,Rn.d.f()}};An.preconnect=function(e,t){typeof e=="string"&&(t?(t=t.crossOrigin,t=typeof t=="string"?t==="use-credentials"?t:"":void 0):t=null,Rn.d.C(e,t))};An.prefetchDNS=function(e){typeof e=="string"&&Rn.d.D(e)};An.preinit=function(e,t){if(typeof e=="string"&&t&&typeof t.as=="string"){var n=t.as,a=vr(n,t.crossOrigin),l=typeof t.integrity=="string"?t.integrity:void 0,i=typeof t.fetchPriority=="string"?t.fetchPriority:void 0;n==="style"?Rn.d.S(e,typeof t.precedence=="string"?t.precedence:void 0,{crossOrigin:a,integrity:l,fetchPriority:i}):n==="script"&&Rn.d.X(e,{crossOrigin:a,integrity:l,fetchPriority:i,nonce:typeof t.nonce=="string"?t.nonce:void 0})}};An.preinitModule=function(e,t){if(typeof e=="string")if(typeof t=="object"&&t!==null){if(t.as==null||t.as==="script"){var n=vr(t.as,t.crossOrigin);Rn.d.M(e,{crossOrigin:n,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0})}}else t==null&&Rn.d.M(e)};An.preload=function(e,t){if(typeof e=="string"&&typeof t=="object"&&t!==null&&typeof t.as=="string"){var n=t.as,a=vr(n,t.crossOrigin);Rn.d.L(e,n,{crossOrigin:a,integrity:typeof t.integrity=="string"?t.integrity:void 0,nonce:typeof t.nonce=="string"?t.nonce:void 0,type:typeof t.type=="string"?t.type:void 0,fetchPriority:typeof t.fetchPriority=="string"?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy=="string"?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet=="string"?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes=="string"?t.imageSizes:void 0,media:typeof t.media=="string"?t.media:void 0})}};An.preloadModule=function(e,t){if(typeof e=="string")if(t){var n=vr(t.as,t.crossOrigin);Rn.d.m(e,{as:typeof t.as=="string"&&t.as!=="script"?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity=="string"?t.integrity:void 0})}else Rn.d.m(e)};An.requestFormReset=function(e){Rn.d.r(e)};An.unstable_batchedUpdates=function(e,t){return e(t)};An.useFormState=function(e,t,n){return lu.H.useFormState(e,t,n)};An.useFormStatus=function(){return lu.H.useHostTransitionStatus()};An.version="19.2.8"});var i0=za((FS,l0)=>{"use strict";function a0(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a0)}catch(e){console.error(e)}}a0(),l0.exports=n0()});var bb=za(Ys=>{"use strict";/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Qt=Fh(),Dm=si(),iv=i0();function _(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function _m(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Vu(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function Bm(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function Om(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function o0(e){if(Vu(e)!==e)throw Error(_(188))}function ov(e){var t=e.alternate;if(!t){if(t=Vu(e),t===null)throw Error(_(188));return t!==e?null:e}for(var n=e,a=t;;){var l=n.return;if(l===null)break;var i=l.alternate;if(i===null){if(a=l.return,a!==null){n=a;continue}break}if(l.child===i.child){for(i=l.child;i;){if(i===n)return o0(l),e;if(i===a)return o0(l),t;i=i.sibling}throw Error(_(188))}if(n.return!==a.return)n=l,a=i;else{for(var o=!1,u=l.child;u;){if(u===n){o=!0,n=l,a=i;break}if(u===a){o=!0,a=l,n=i;break}u=u.sibling}if(!o){for(u=i.child;u;){if(u===n){o=!0,n=i,a=l;break}if(u===a){o=!0,a=i,n=l;break}u=u.sibling}if(!o)throw Error(_(189))}}if(n.alternate!==a)throw Error(_(190))}if(n.tag!==3)throw Error(_(188));return n.stateNode.current===n?e:t}function Um(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=Um(e),t!==null)return t;e=e.sibling}return null}var St=Object.assign,uv=Symbol.for("react.element"),yr=Symbol.for("react.transitional.element"),du=Symbol.for("react.portal"),Ii=Symbol.for("react.fragment"),Nm=Symbol.for("react.strict_mode"),of=Symbol.for("react.profiler"),Gm=Symbol.for("react.consumer"),ul=Symbol.for("react.context"),td=Symbol.for("react.forward_ref"),uf=Symbol.for("react.suspense"),rf=Symbol.for("react.suspense_list"),nd=Symbol.for("react.memo"),_l=Symbol.for("react.lazy"),sf=Symbol.for("react.activity"),rv=Symbol.for("react.memo_cache_sentinel"),u0=Symbol.iterator;function iu(e){return e===null||typeof e!="object"?null:(e=u0&&e[u0]||e["@@iterator"],typeof e=="function"?e:null)}var sv=Symbol.for("react.client.reference");function cf(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===sv?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Ii:return"Fragment";case of:return"Profiler";case Nm:return"StrictMode";case uf:return"Suspense";case rf:return"SuspenseList";case sf:return"Activity"}if(typeof e=="object")switch(e.$$typeof){case du:return"Portal";case ul:return e.displayName||"Context";case Gm:return(e._context.displayName||"Context")+".Consumer";case td:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case nd:return t=e.displayName||null,t!==null?t:cf(e.type)||"Memo";case _l:t=e._payload,e=e._init;try{return cf(e(t))}catch{}}return null}var hu=Array.isArray,xe=Dm.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,et=iv.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,pi={pending:!1,data:null,method:null,action:null},ff=[],eo=-1;function Ua(e){return{current:e}}function It(e){0>eo||(e.current=ff[eo],ff[eo]=null,eo--)}function mt(e,t){eo++,ff[eo]=e.current,e.current=t}var Oa=Ua(null),Lu=Ua(null),Yl=Ua(null),Pr=Ua(null);function Ir(e,t){switch(mt(Yl,t),mt(Lu,e),mt(Oa,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?mm(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=mm(t),e=ab(t,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}It(Oa),mt(Oa,e)}function yo(){It(Oa),It(Lu),It(Yl)}function df(e){e.memoizedState!==null&&mt(Pr,e);var t=Oa.current,n=ab(t,e.type);t!==n&&(mt(Lu,e),mt(Oa,n))}function es(e){Lu.current===e&&(It(Oa),It(Lu)),Pr.current===e&&(It(Pr),qu._currentValue=pi)}var Rc,r0;function fi(e){if(Rc===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);Rc=t&&t[1]||"",r0=-1<n.stack.indexOf(`
    at`)?" (<anonymous>)":-1<n.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Rc+e+r0}var Ac=!1;function Cc(e,t){if(!e||Ac)return"";Ac=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var a={DetermineComponentFrameRoot:function(){try{if(t){var h=function(){throw Error()};if(Object.defineProperty(h.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(h,[])}catch(v){var m=v}Reflect.construct(e,[],h)}else{try{h.call()}catch(v){m=v}e.call(h.prototype)}}else{try{throw Error()}catch(v){m=v}(h=e())&&typeof h.catch=="function"&&h.catch(function(){})}}catch(v){if(v&&m&&typeof v.stack=="string")return[v.stack,m.stack]}return[null,null]}};a.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var l=Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot,"name");l&&l.configurable&&Object.defineProperty(a.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var i=a.DetermineComponentFrameRoot(),o=i[0],u=i[1];if(o&&u){var r=o.split(`
`),s=u.split(`
`);for(l=a=0;a<r.length&&!r[a].includes("DetermineComponentFrameRoot");)a++;for(;l<s.length&&!s[l].includes("DetermineComponentFrameRoot");)l++;if(a===r.length||l===s.length)for(a=r.length-1,l=s.length-1;1<=a&&0<=l&&r[a]!==s[l];)l--;for(;1<=a&&0<=l;a--,l--)if(r[a]!==s[l]){if(a!==1||l!==1)do if(a--,l--,0>l||r[a]!==s[l]){var d=`
`+r[a].replace(" at new "," at ");return e.displayName&&d.includes("<anonymous>")&&(d=d.replace("<anonymous>",e.displayName)),d}while(1<=a&&0<=l);break}}}finally{Ac=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:"")?fi(n):""}function cv(e,t){switch(e.tag){case 26:case 27:case 5:return fi(e.type);case 16:return fi("Lazy");case 13:return e.child!==t&&t!==null?fi("Suspense Fallback"):fi("Suspense");case 19:return fi("SuspenseList");case 0:case 15:return Cc(e.type,!1);case 11:return Cc(e.type.render,!1);case 1:return Cc(e.type,!0);case 31:return fi("Activity");default:return""}}function s0(e){try{var t="",n=null;do t+=cv(e,n),n=e,e=e.return;while(e);return t}catch(a){return`
Error generating stack: `+a.message+`
`+a.stack}}var hf=Object.prototype.hasOwnProperty,ad=Qt.unstable_scheduleCallback,zc=Qt.unstable_cancelCallback,fv=Qt.unstable_shouldYield,dv=Qt.unstable_requestPaint,Wn=Qt.unstable_now,hv=Qt.unstable_getCurrentPriorityLevel,km=Qt.unstable_ImmediatePriority,Hm=Qt.unstable_UserBlockingPriority,ts=Qt.unstable_NormalPriority,mv=Qt.unstable_LowPriority,Xm=Qt.unstable_IdlePriority,pv=Qt.log,gv=Qt.unstable_setDisableYieldValue,ju=null,Kn=null;function kl(e){if(typeof pv=="function"&&gv(e),Kn&&typeof Kn.setStrictMode=="function")try{Kn.setStrictMode(ju,e)}catch{}}var Zn=Math.clz32?Math.clz32:yv,bv=Math.log,vv=Math.LN2;function yv(e){return e>>>=0,e===0?32:31-(bv(e)/vv|0)|0}var xr=256,Sr=262144,wr=4194304;function di(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function As(e,t,n){var a=e.pendingLanes;if(a===0)return 0;var l=0,i=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var u=a&134217727;return u!==0?(a=u&~i,a!==0?l=di(a):(o&=u,o!==0?l=di(o):n||(n=u&~e,n!==0&&(l=di(n))))):(u=a&~i,u!==0?l=di(u):o!==0?l=di(o):n||(n=a&~e,n!==0&&(l=di(n)))),l===0?0:t!==0&&t!==l&&(t&i)===0&&(i=l&-l,n=t&-t,i>=n||i===32&&(n&4194048)!==0)?t:l}function Qu(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function xv(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function qm(){var e=wr;return wr<<=1,(wr&62914560)===0&&(wr=4194304),e}function Lc(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function Wu(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function Sv(e,t,n,a,l,i){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var u=e.entanglements,r=e.expirationTimes,s=e.hiddenUpdates;for(n=o&~n;0<n;){var d=31-Zn(n),h=1<<d;u[d]=0,r[d]=-1;var m=s[d];if(m!==null)for(s[d]=null,d=0;d<m.length;d++){var v=m[d];v!==null&&(v.lane&=-536870913)}n&=~h}a!==0&&Fm(e,a,0),i!==0&&l===0&&e.tag!==0&&(e.suspendedLanes|=i&~(o&~t))}function Fm(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var a=31-Zn(t);e.entangledLanes|=t,e.entanglements[a]=e.entanglements[a]|1073741824|n&261930}function Ym(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var a=31-Zn(n),l=1<<a;l&t|e[a]&t&&(e[a]|=t),n&=~l}}function Vm(e,t){var n=t&-t;return n=(n&42)!==0?1:ld(n),(n&(e.suspendedLanes|t))!==0?0:n}function ld(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function id(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function jm(){var e=et.p;return e!==0?e:(e=window.event,e===void 0?32:mb(e.type))}function c0(e,t){var n=et.p;try{return et.p=e,t()}finally{et.p=n}}var ni=Math.random().toString(36).slice(2),ln="__reactFiber$"+ni,kn="__reactProps$"+ni,Lo="__reactContainer$"+ni,mf="__reactEvents$"+ni,wv="__reactListeners$"+ni,Ev="__reactHandles$"+ni,f0="__reactResources$"+ni,Ku="__reactMarker$"+ni;function od(e){delete e[ln],delete e[kn],delete e[mf],delete e[wv],delete e[Ev]}function to(e){var t=e[ln];if(t)return t;for(var n=e.parentNode;n;){if(t=n[Lo]||n[ln]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=ym(e);e!==null;){if(n=e[ln])return n;e=ym(e)}return t}e=n,n=e.parentNode}return null}function Do(e){if(e=e[ln]||e[Lo]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function mu(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(_(33))}function fo(e){var t=e[f0];return t||(t=e[f0]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function Pt(e){e[Ku]=!0}var Qm=new Set,Wm={};function Ti(e,t){xo(e,t),xo(e+"Capture",t)}function xo(e,t){for(Wm[e]=t,e=0;e<t.length;e++)Qm.add(t[e])}var Mv=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),d0={},h0={};function Tv(e){return hf.call(h0,e)?!0:hf.call(d0,e)?!1:Mv.test(e)?h0[e]=!0:(d0[e]=!0,!1)}function Gr(e,t,n){if(Tv(t))if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var a=t.toLowerCase().slice(0,5);if(a!=="data-"&&a!=="aria-"){e.removeAttribute(t);return}}e.setAttribute(t,""+n)}}function Er(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttribute(t,""+n)}}function el(e,t,n,a){if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(n);return}e.setAttributeNS(t,n,""+a)}}function la(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Km(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function Rv(e,t,n){var a=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof a<"u"&&typeof a.get=="function"&&typeof a.set=="function"){var l=a.get,i=a.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return l.call(this)},set:function(o){n=""+o,i.call(this,o)}}),Object.defineProperty(e,t,{enumerable:a.enumerable}),{getValue:function(){return n},setValue:function(o){n=""+o},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function pf(e){if(!e._valueTracker){var t=Km(e)?"checked":"value";e._valueTracker=Rv(e,t,""+e[t])}}function Zm(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),a="";return e&&(a=Km(e)?e.checked?"true":"false":e.value),e=a,e!==n?(t.setValue(e),!0):!1}function ns(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}var Av=/[\n"\\]/g;function ua(e){return e.replace(Av,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function gf(e,t,n,a,l,i,o,u){e.name="",o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"?e.type=o:e.removeAttribute("type"),t!=null?o==="number"?(t===0&&e.value===""||e.value!=t)&&(e.value=""+la(t)):e.value!==""+la(t)&&(e.value=""+la(t)):o!=="submit"&&o!=="reset"||e.removeAttribute("value"),t!=null?bf(e,o,la(t)):n!=null?bf(e,o,la(n)):a!=null&&e.removeAttribute("value"),l==null&&i!=null&&(e.defaultChecked=!!i),l!=null&&(e.checked=l&&typeof l!="function"&&typeof l!="symbol"),u!=null&&typeof u!="function"&&typeof u!="symbol"&&typeof u!="boolean"?e.name=""+la(u):e.removeAttribute("name")}function $m(e,t,n,a,l,i,o,u){if(i!=null&&typeof i!="function"&&typeof i!="symbol"&&typeof i!="boolean"&&(e.type=i),t!=null||n!=null){if(!(i!=="submit"&&i!=="reset"||t!=null)){pf(e);return}n=n!=null?""+la(n):"",t=t!=null?""+la(t):n,u||t===e.value||(e.value=t),e.defaultValue=t}a=a??l,a=typeof a!="function"&&typeof a!="symbol"&&!!a,e.checked=u?e.checked:!!a,e.defaultChecked=!!a,o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"&&(e.name=o),pf(e)}function bf(e,t,n){t==="number"&&ns(e.ownerDocument)===e||e.defaultValue===""+n||(e.defaultValue=""+n)}function ho(e,t,n,a){if(e=e.options,t){t={};for(var l=0;l<n.length;l++)t["$"+n[l]]=!0;for(n=0;n<e.length;n++)l=t.hasOwnProperty("$"+e[n].value),e[n].selected!==l&&(e[n].selected=l),l&&a&&(e[n].defaultSelected=!0)}else{for(n=""+la(n),t=null,l=0;l<e.length;l++){if(e[l].value===n){e[l].selected=!0,a&&(e[l].defaultSelected=!0);return}t!==null||e[l].disabled||(t=e[l])}t!==null&&(t.selected=!0)}}function Jm(e,t,n){if(t!=null&&(t=""+la(t),t!==e.value&&(e.value=t),n==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=n!=null?""+la(n):""}function Pm(e,t,n,a){if(t==null){if(a!=null){if(n!=null)throw Error(_(92));if(hu(a)){if(1<a.length)throw Error(_(93));a=a[0]}n=a}n==null&&(n=""),t=n}n=la(t),e.defaultValue=n,a=e.textContent,a===n&&a!==""&&a!==null&&(e.value=a),pf(e)}function So(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var Cv=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function m0(e,t,n){var a=t.indexOf("--")===0;n==null||typeof n=="boolean"||n===""?a?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":a?e.setProperty(t,n):typeof n!="number"||n===0||Cv.has(t)?t==="float"?e.cssFloat=n:e[t]=(""+n).trim():e[t]=n+"px"}function Im(e,t,n){if(t!=null&&typeof t!="object")throw Error(_(62));if(e=e.style,n!=null){for(var a in n)!n.hasOwnProperty(a)||t!=null&&t.hasOwnProperty(a)||(a.indexOf("--")===0?e.setProperty(a,""):a==="float"?e.cssFloat="":e[a]="");for(var l in t)a=t[l],t.hasOwnProperty(l)&&n[l]!==a&&m0(e,l,a)}else for(var i in t)t.hasOwnProperty(i)&&m0(e,i,t[i])}function ud(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var zv=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Lv=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function kr(e){return Lv.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function rl(){}var vf=null;function rd(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var no=null,mo=null;function p0(e){var t=Do(e);if(t&&(e=t.stateNode)){var n=e[kn]||null;e:switch(e=t.stateNode,t.type){case"input":if(gf(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll('input[name="'+ua(""+t)+'"][type="radio"]'),t=0;t<n.length;t++){var a=n[t];if(a!==e&&a.form===e.form){var l=a[kn]||null;if(!l)throw Error(_(90));gf(a,l.value,l.defaultValue,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name)}}for(t=0;t<n.length;t++)a=n[t],a.form===e.form&&Zm(a)}break e;case"textarea":Jm(e,n.value,n.defaultValue);break e;case"select":t=n.value,t!=null&&ho(e,!!n.multiple,t,!1)}}}var Dc=!1;function ep(e,t,n){if(Dc)return e(t,n);Dc=!0;try{var a=e(t);return a}finally{if(Dc=!1,(no!==null||mo!==null)&&(Hs(),no&&(t=no,e=mo,mo=no=null,p0(t),e)))for(t=0;t<e.length;t++)p0(e[t])}}function Du(e,t){var n=e.stateNode;if(n===null)return null;var a=n[kn]||null;if(a===null)return null;n=a[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(a=!a.disabled)||(e=e.type,a=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!a;break e;default:e=!1}if(e)return null;if(n&&typeof n!="function")throw Error(_(231,t,typeof n));return n}var hl=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),yf=!1;if(hl)try{Ki={},Object.defineProperty(Ki,"passive",{get:function(){yf=!0}}),window.addEventListener("test",Ki,Ki),window.removeEventListener("test",Ki,Ki)}catch{yf=!1}var Ki,Hl=null,sd=null,Hr=null;function tp(){if(Hr)return Hr;var e,t=sd,n=t.length,a,l="value"in Hl?Hl.value:Hl.textContent,i=l.length;for(e=0;e<n&&t[e]===l[e];e++);var o=n-e;for(a=1;a<=o&&t[n-a]===l[i-a];a++);return Hr=l.slice(e,1<a?1-a:void 0)}function Xr(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function Mr(){return!0}function g0(){return!1}function Hn(e){function t(n,a,l,i,o){this._reactName=n,this._targetInst=l,this.type=a,this.nativeEvent=i,this.target=o,this.currentTarget=null;for(var u in e)e.hasOwnProperty(u)&&(n=e[u],this[u]=n?n(i):i[u]);return this.isDefaultPrevented=(i.defaultPrevented!=null?i.defaultPrevented:i.returnValue===!1)?Mr:g0,this.isPropagationStopped=g0,this}return St(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=Mr)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=Mr)},persist:function(){},isPersistent:Mr}),t}var Ri={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Cs=Hn(Ri),Zu=St({},Ri,{view:0,detail:0}),Dv=Hn(Zu),_c,Bc,ou,zs=St({},Zu,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:cd,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==ou&&(ou&&e.type==="mousemove"?(_c=e.screenX-ou.screenX,Bc=e.screenY-ou.screenY):Bc=_c=0,ou=e),_c)},movementY:function(e){return"movementY"in e?e.movementY:Bc}}),b0=Hn(zs),_v=St({},zs,{dataTransfer:0}),Bv=Hn(_v),Ov=St({},Zu,{relatedTarget:0}),Oc=Hn(Ov),Uv=St({},Ri,{animationName:0,elapsedTime:0,pseudoElement:0}),Nv=Hn(Uv),Gv=St({},Ri,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),kv=Hn(Gv),Hv=St({},Ri,{data:0}),v0=Hn(Hv),Xv={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},qv={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Fv={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Yv(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=Fv[e])?!!t[e]:!1}function cd(){return Yv}var Vv=St({},Zu,{key:function(e){if(e.key){var t=Xv[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Xr(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?qv[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:cd,charCode:function(e){return e.type==="keypress"?Xr(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Xr(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),jv=Hn(Vv),Qv=St({},zs,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),y0=Hn(Qv),Wv=St({},Zu,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:cd}),Kv=Hn(Wv),Zv=St({},Ri,{propertyName:0,elapsedTime:0,pseudoElement:0}),$v=Hn(Zv),Jv=St({},zs,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),Pv=Hn(Jv),Iv=St({},Ri,{newState:0,oldState:0}),ey=Hn(Iv),ty=[9,13,27,32],fd=hl&&"CompositionEvent"in window,bu=null;hl&&"documentMode"in document&&(bu=document.documentMode);var ny=hl&&"TextEvent"in window&&!bu,np=hl&&(!fd||bu&&8<bu&&11>=bu),x0=" ",S0=!1;function ap(e,t){switch(e){case"keyup":return ty.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function lp(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var ao=!1;function ay(e,t){switch(e){case"compositionend":return lp(t);case"keypress":return t.which!==32?null:(S0=!0,x0);case"textInput":return e=t.data,e===x0&&S0?null:e;default:return null}}function ly(e,t){if(ao)return e==="compositionend"||!fd&&ap(e,t)?(e=tp(),Hr=sd=Hl=null,ao=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return np&&t.locale!=="ko"?null:t.data;default:return null}}var iy={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function w0(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!iy[e.type]:t==="textarea"}function ip(e,t,n,a){no?mo?mo.push(a):mo=[a]:no=a,t=xs(t,"onChange"),0<t.length&&(n=new Cs("onChange","change",null,n,a),e.push({event:n,listeners:t}))}var vu=null,_u=null;function oy(e){eb(e,0)}function Ls(e){var t=mu(e);if(Zm(t))return e}function E0(e,t){if(e==="change")return t}var op=!1;hl&&(hl?(Rr="oninput"in document,Rr||(Uc=document.createElement("div"),Uc.setAttribute("oninput","return;"),Rr=typeof Uc.oninput=="function"),Tr=Rr):Tr=!1,op=Tr&&(!document.documentMode||9<document.documentMode));var Tr,Rr,Uc;function M0(){vu&&(vu.detachEvent("onpropertychange",up),_u=vu=null)}function up(e){if(e.propertyName==="value"&&Ls(_u)){var t=[];ip(t,_u,e,rd(e)),ep(oy,t)}}function uy(e,t,n){e==="focusin"?(M0(),vu=t,_u=n,vu.attachEvent("onpropertychange",up)):e==="focusout"&&M0()}function ry(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Ls(_u)}function sy(e,t){if(e==="click")return Ls(t)}function cy(e,t){if(e==="input"||e==="change")return Ls(t)}function fy(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var Jn=typeof Object.is=="function"?Object.is:fy;function Bu(e,t){if(Jn(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var n=Object.keys(e),a=Object.keys(t);if(n.length!==a.length)return!1;for(a=0;a<n.length;a++){var l=n[a];if(!hf.call(t,l)||!Jn(e[l],t[l]))return!1}return!0}function T0(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function R0(e,t){var n=T0(e);e=0;for(var a;n;){if(n.nodeType===3){if(a=e+n.textContent.length,e<=t&&a>=t)return{node:n,offset:t-e};e=a}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=T0(n)}}function rp(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?rp(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function sp(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=ns(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href=="string"}catch{n=!1}if(n)e=t.contentWindow;else break;t=ns(e.document)}return t}function dd(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}var dy=hl&&"documentMode"in document&&11>=document.documentMode,lo=null,xf=null,yu=null,Sf=!1;function A0(e,t,n){var a=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Sf||lo==null||lo!==ns(a)||(a=lo,"selectionStart"in a&&dd(a)?a={start:a.selectionStart,end:a.selectionEnd}:(a=(a.ownerDocument&&a.ownerDocument.defaultView||window).getSelection(),a={anchorNode:a.anchorNode,anchorOffset:a.anchorOffset,focusNode:a.focusNode,focusOffset:a.focusOffset}),yu&&Bu(yu,a)||(yu=a,a=xs(xf,"onSelect"),0<a.length&&(t=new Cs("onSelect","select",null,t,n),e.push({event:t,listeners:a}),t.target=lo)))}function ci(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var io={animationend:ci("Animation","AnimationEnd"),animationiteration:ci("Animation","AnimationIteration"),animationstart:ci("Animation","AnimationStart"),transitionrun:ci("Transition","TransitionRun"),transitionstart:ci("Transition","TransitionStart"),transitioncancel:ci("Transition","TransitionCancel"),transitionend:ci("Transition","TransitionEnd")},Nc={},cp={};hl&&(cp=document.createElement("div").style,"AnimationEvent"in window||(delete io.animationend.animation,delete io.animationiteration.animation,delete io.animationstart.animation),"TransitionEvent"in window||delete io.transitionend.transition);function Ai(e){if(Nc[e])return Nc[e];if(!io[e])return e;var t=io[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in cp)return Nc[e]=t[n];return e}var fp=Ai("animationend"),dp=Ai("animationiteration"),hp=Ai("animationstart"),hy=Ai("transitionrun"),my=Ai("transitionstart"),py=Ai("transitioncancel"),mp=Ai("transitionend"),pp=new Map,wf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");wf.push("scrollEnd");function Ta(e,t){pp.set(e,t),Ti(t,[e])}var as=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},aa=[],oo=0,hd=0;function Ds(){for(var e=oo,t=hd=oo=0;t<e;){var n=aa[t];aa[t++]=null;var a=aa[t];aa[t++]=null;var l=aa[t];aa[t++]=null;var i=aa[t];if(aa[t++]=null,a!==null&&l!==null){var o=a.pending;o===null?l.next=l:(l.next=o.next,o.next=l),a.pending=l}i!==0&&gp(n,l,i)}}function _s(e,t,n,a){aa[oo++]=e,aa[oo++]=t,aa[oo++]=n,aa[oo++]=a,hd|=a,e.lanes|=a,e=e.alternate,e!==null&&(e.lanes|=a)}function md(e,t,n,a){return _s(e,t,n,a),ls(e)}function Ci(e,t){return _s(e,null,null,t),ls(e)}function gp(e,t,n){e.lanes|=n;var a=e.alternate;a!==null&&(a.lanes|=n);for(var l=!1,i=e.return;i!==null;)i.childLanes|=n,a=i.alternate,a!==null&&(a.childLanes|=n),i.tag===22&&(e=i.stateNode,e===null||e._visibility&1||(l=!0)),e=i,i=i.return;return e.tag===3?(i=e.stateNode,l&&t!==null&&(l=31-Zn(n),e=i.hiddenUpdates,a=e[l],a===null?e[l]=[t]:a.push(t),t.lane=n|536870912),i):null}function ls(e){if(50<Cu)throw Cu=0,Yf=null,Error(_(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var uo={};function gy(e,t,n,a){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=a,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function jn(e,t,n,a){return new gy(e,t,n,a)}function pd(e){return e=e.prototype,!(!e||!e.isReactComponent)}function cl(e,t){var n=e.alternate;return n===null?(n=jn(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&65011712,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function bp(e,t){e.flags&=65011714;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function qr(e,t,n,a,l,i){var o=0;if(a=e,typeof e=="function")pd(e)&&(o=1);else if(typeof e=="string")o=y2(e,n,Oa.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(e){case sf:return e=jn(31,n,t,l),e.elementType=sf,e.lanes=i,e;case Ii:return gi(n.children,l,i,t);case Nm:o=8,l|=24;break;case of:return e=jn(12,n,t,l|2),e.elementType=of,e.lanes=i,e;case uf:return e=jn(13,n,t,l),e.elementType=uf,e.lanes=i,e;case rf:return e=jn(19,n,t,l),e.elementType=rf,e.lanes=i,e;default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case ul:o=10;break e;case Gm:o=9;break e;case td:o=11;break e;case nd:o=14;break e;case _l:o=16,a=null;break e}o=29,n=Error(_(130,e===null?"null":typeof e,"")),a=null}return t=jn(o,n,t,l),t.elementType=e,t.type=a,t.lanes=i,t}function gi(e,t,n,a){return e=jn(7,e,a,t),e.lanes=n,e}function Gc(e,t,n){return e=jn(6,e,null,t),e.lanes=n,e}function vp(e){var t=jn(18,null,null,0);return t.stateNode=e,t}function kc(e,t,n){return t=jn(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var C0=new WeakMap;function ra(e,t){if(typeof e=="object"&&e!==null){var n=C0.get(e);return n!==void 0?n:(t={value:e,source:t,stack:s0(t)},C0.set(e,t),t)}return{value:e,source:t,stack:s0(t)}}var ro=[],so=0,is=null,Ou=0,ia=[],oa=0,Pl=null,Da=1,_a="";function il(e,t){ro[so++]=Ou,ro[so++]=is,is=e,Ou=t}function yp(e,t,n){ia[oa++]=Da,ia[oa++]=_a,ia[oa++]=Pl,Pl=e;var a=Da;e=_a;var l=32-Zn(a)-1;a&=~(1<<l),n+=1;var i=32-Zn(t)+l;if(30<i){var o=l-l%5;i=(a&(1<<o)-1).toString(32),a>>=o,l-=o,Da=1<<32-Zn(t)+l|n<<l|a,_a=i+e}else Da=1<<i|n<<l|a,_a=e}function gd(e){e.return!==null&&(il(e,1),yp(e,1,0))}function bd(e){for(;e===is;)is=ro[--so],ro[so]=null,Ou=ro[--so],ro[so]=null;for(;e===Pl;)Pl=ia[--oa],ia[oa]=null,_a=ia[--oa],ia[oa]=null,Da=ia[--oa],ia[oa]=null}function xp(e,t){ia[oa++]=Da,ia[oa++]=_a,ia[oa++]=Pl,Da=t.id,_a=t.overflow,Pl=e}var on=null,xt=null,Fe=!1,Vl=null,sa=!1,Ef=Error(_(519));function Il(e){var t=Error(_(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Uu(ra(t,e)),Ef}function z0(e){var t=e.stateNode,n=e.type,a=e.memoizedProps;switch(t[ln]=e,t[kn]=a,n){case"dialog":Oe("cancel",t),Oe("close",t);break;case"iframe":case"object":case"embed":Oe("load",t);break;case"video":case"audio":for(n=0;n<Hu.length;n++)Oe(Hu[n],t);break;case"source":Oe("error",t);break;case"img":case"image":case"link":Oe("error",t),Oe("load",t);break;case"details":Oe("toggle",t);break;case"input":Oe("invalid",t),$m(t,a.value,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name,!0);break;case"select":Oe("invalid",t);break;case"textarea":Oe("invalid",t),Pm(t,a.value,a.defaultValue,a.children)}n=a.children,typeof n!="string"&&typeof n!="number"&&typeof n!="bigint"||t.textContent===""+n||a.suppressHydrationWarning===!0||nb(t.textContent,n)?(a.popover!=null&&(Oe("beforetoggle",t),Oe("toggle",t)),a.onScroll!=null&&Oe("scroll",t),a.onScrollEnd!=null&&Oe("scrollend",t),a.onClick!=null&&(t.onclick=rl),t=!0):t=!1,t||Il(e,!0)}function L0(e){for(on=e.return;on;)switch(on.tag){case 5:case 31:case 13:sa=!1;return;case 27:case 3:sa=!0;return;default:on=on.return}}function Zi(e){if(e!==on)return!1;if(!Fe)return L0(e),Fe=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=!(n!=="form"&&n!=="button")||Kf(e.type,e.memoizedProps)),n=!n),n&&xt&&Il(e),L0(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(_(317));xt=vm(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(_(317));xt=vm(e)}else t===27?(t=xt,ai(e.type)?(e=Pf,Pf=null,xt=e):xt=t):xt=on?fa(e.stateNode.nextSibling):null;return!0}function xi(){xt=on=null,Fe=!1}function Hc(){var e=Vl;return e!==null&&(Nn===null?Nn=e:Nn.push.apply(Nn,e),Vl=null),e}function Uu(e){Vl===null?Vl=[e]:Vl.push(e)}var Mf=Ua(null),zi=null,sl=null;function Ol(e,t,n){mt(Mf,t._currentValue),t._currentValue=n}function fl(e){e._currentValue=Mf.current,It(Mf)}function Tf(e,t,n){for(;e!==null;){var a=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,a!==null&&(a.childLanes|=t)):a!==null&&(a.childLanes&t)!==t&&(a.childLanes|=t),e===n)break;e=e.return}}function Rf(e,t,n,a){var l=e.child;for(l!==null&&(l.return=e);l!==null;){var i=l.dependencies;if(i!==null){var o=l.child;i=i.firstContext;e:for(;i!==null;){var u=i;i=l;for(var r=0;r<t.length;r++)if(u.context===t[r]){i.lanes|=n,u=i.alternate,u!==null&&(u.lanes|=n),Tf(i.return,n,e),a||(o=null);break e}i=u.next}}else if(l.tag===18){if(o=l.return,o===null)throw Error(_(341));o.lanes|=n,i=o.alternate,i!==null&&(i.lanes|=n),Tf(o,n,e),o=null}else o=l.child;if(o!==null)o.return=l;else for(o=l;o!==null;){if(o===e){o=null;break}if(l=o.sibling,l!==null){l.return=o.return,o=l;break}o=o.return}l=o}}function _o(e,t,n,a){e=null;for(var l=t,i=!1;l!==null;){if(!i){if((l.flags&524288)!==0)i=!0;else if((l.flags&262144)!==0)break}if(l.tag===10){var o=l.alternate;if(o===null)throw Error(_(387));if(o=o.memoizedProps,o!==null){var u=l.type;Jn(l.pendingProps.value,o.value)||(e!==null?e.push(u):e=[u])}}else if(l===Pr.current){if(o=l.alternate,o===null)throw Error(_(387));o.memoizedState.memoizedState!==l.memoizedState.memoizedState&&(e!==null?e.push(qu):e=[qu])}l=l.return}e!==null&&Rf(t,e,n,a),t.flags|=262144}function os(e){for(e=e.firstContext;e!==null;){if(!Jn(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Si(e){zi=e,sl=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function un(e){return Sp(zi,e)}function Ar(e,t){return zi===null&&Si(e),Sp(e,t)}function Sp(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},sl===null){if(e===null)throw Error(_(308));sl=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else sl=sl.next=t;return n}var by=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(n,a){e.push(a)}};this.abort=function(){t.aborted=!0,e.forEach(function(n){return n()})}},vy=Qt.unstable_scheduleCallback,yy=Qt.unstable_NormalPriority,Ft={$$typeof:ul,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function vd(){return{controller:new by,data:new Map,refCount:0}}function $u(e){e.refCount--,e.refCount===0&&vy(yy,function(){e.controller.abort()})}var xu=null,Af=0,wo=0,po=null;function xy(e,t){if(xu===null){var n=xu=[];Af=0,wo=Yd(),po={status:"pending",value:void 0,then:function(a){n.push(a)}}}return Af++,t.then(D0,D0),t}function D0(){if(--Af===0&&xu!==null){po!==null&&(po.status="fulfilled");var e=xu;xu=null,wo=0,po=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function Sy(e,t){var n=[],a={status:"pending",value:null,reason:null,then:function(l){n.push(l)}};return e.then(function(){a.status="fulfilled",a.value=t;for(var l=0;l<n.length;l++)(0,n[l])(t)},function(l){for(a.status="rejected",a.reason=l,l=0;l<n.length;l++)(0,n[l])(void 0)}),a}var _0=xe.S;xe.S=function(e,t){Ug=Wn(),typeof t=="object"&&t!==null&&typeof t.then=="function"&&xy(e,t),_0!==null&&_0(e,t)};var bi=Ua(null);function yd(){var e=bi.current;return e!==null?e:ft.pooledCache}function Fr(e,t){t===null?mt(bi,bi.current):mt(bi,t.pool)}function wp(){var e=yd();return e===null?null:{parent:Ft._currentValue,pool:e}}var Bo=Error(_(460)),xd=Error(_(474)),Bs=Error(_(542)),us={then:function(){}};function B0(e){return e=e.status,e==="fulfilled"||e==="rejected"}function Ep(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(rl,rl),t=n),t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,U0(e),e;default:if(typeof t.status=="string")t.then(rl,rl);else{if(e=ft,e!==null&&100<e.shellSuspendCounter)throw Error(_(482));e=t,e.status="pending",e.then(function(a){if(t.status==="pending"){var l=t;l.status="fulfilled",l.value=a}},function(a){if(t.status==="pending"){var l=t;l.status="rejected",l.reason=a}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,U0(e),e}throw vi=t,Bo}}function hi(e){try{var t=e._init;return t(e._payload)}catch(n){throw n!==null&&typeof n=="object"&&typeof n.then=="function"?(vi=n,Bo):n}}var vi=null;function O0(){if(vi===null)throw Error(_(459));var e=vi;return vi=null,e}function U0(e){if(e===Bo||e===Bs)throw Error(_(483))}var go=null,Nu=0;function Cr(e){var t=Nu;return Nu+=1,go===null&&(go=[]),Ep(go,e,t)}function uu(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function zr(e,t){throw t.$$typeof===uv?Error(_(525)):(e=Object.prototype.toString.call(t),Error(_(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)))}function Mp(e){function t(b,f){if(e){var p=b.deletions;p===null?(b.deletions=[f],b.flags|=16):p.push(f)}}function n(b,f){if(!e)return null;for(;f!==null;)t(b,f),f=f.sibling;return null}function a(b){for(var f=new Map;b!==null;)b.key!==null?f.set(b.key,b):f.set(b.index,b),b=b.sibling;return f}function l(b,f){return b=cl(b,f),b.index=0,b.sibling=null,b}function i(b,f,p){return b.index=p,e?(p=b.alternate,p!==null?(p=p.index,p<f?(b.flags|=67108866,f):p):(b.flags|=67108866,f)):(b.flags|=1048576,f)}function o(b){return e&&b.alternate===null&&(b.flags|=67108866),b}function u(b,f,p,x){return f===null||f.tag!==6?(f=Gc(p,b.mode,x),f.return=b,f):(f=l(f,p),f.return=b,f)}function r(b,f,p,x){var S=p.type;return S===Ii?d(b,f,p.props.children,x,p.key):f!==null&&(f.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===_l&&hi(S)===f.type)?(f=l(f,p.props),uu(f,p),f.return=b,f):(f=qr(p.type,p.key,p.props,null,b.mode,x),uu(f,p),f.return=b,f)}function s(b,f,p,x){return f===null||f.tag!==4||f.stateNode.containerInfo!==p.containerInfo||f.stateNode.implementation!==p.implementation?(f=kc(p,b.mode,x),f.return=b,f):(f=l(f,p.children||[]),f.return=b,f)}function d(b,f,p,x,S){return f===null||f.tag!==7?(f=gi(p,b.mode,x,S),f.return=b,f):(f=l(f,p),f.return=b,f)}function h(b,f,p){if(typeof f=="string"&&f!==""||typeof f=="number"||typeof f=="bigint")return f=Gc(""+f,b.mode,p),f.return=b,f;if(typeof f=="object"&&f!==null){switch(f.$$typeof){case yr:return p=qr(f.type,f.key,f.props,null,b.mode,p),uu(p,f),p.return=b,p;case du:return f=kc(f,b.mode,p),f.return=b,f;case _l:return f=hi(f),h(b,f,p)}if(hu(f)||iu(f))return f=gi(f,b.mode,p,null),f.return=b,f;if(typeof f.then=="function")return h(b,Cr(f),p);if(f.$$typeof===ul)return h(b,Ar(b,f),p);zr(b,f)}return null}function m(b,f,p,x){var S=f!==null?f.key:null;if(typeof p=="string"&&p!==""||typeof p=="number"||typeof p=="bigint")return S!==null?null:u(b,f,""+p,x);if(typeof p=="object"&&p!==null){switch(p.$$typeof){case yr:return p.key===S?r(b,f,p,x):null;case du:return p.key===S?s(b,f,p,x):null;case _l:return p=hi(p),m(b,f,p,x)}if(hu(p)||iu(p))return S!==null?null:d(b,f,p,x,null);if(typeof p.then=="function")return m(b,f,Cr(p),x);if(p.$$typeof===ul)return m(b,f,Ar(b,p),x);zr(b,p)}return null}function v(b,f,p,x,S){if(typeof x=="string"&&x!==""||typeof x=="number"||typeof x=="bigint")return b=b.get(p)||null,u(f,b,""+x,S);if(typeof x=="object"&&x!==null){switch(x.$$typeof){case yr:return b=b.get(x.key===null?p:x.key)||null,r(f,b,x,S);case du:return b=b.get(x.key===null?p:x.key)||null,s(f,b,x,S);case _l:return x=hi(x),v(b,f,p,x,S)}if(hu(x)||iu(x))return b=b.get(p)||null,d(f,b,x,S,null);if(typeof x.then=="function")return v(b,f,p,Cr(x),S);if(x.$$typeof===ul)return v(b,f,p,Ar(f,x),S);zr(f,x)}return null}function E(b,f,p,x){for(var S=null,H=null,z=f,k=f=0,q=null;z!==null&&k<p.length;k++){z.index>k?(q=z,z=null):q=z.sibling;var V=m(b,z,p[k],x);if(V===null){z===null&&(z=q);break}e&&z&&V.alternate===null&&t(b,z),f=i(V,f,k),H===null?S=V:H.sibling=V,H=V,z=q}if(k===p.length)return n(b,z),Fe&&il(b,k),S;if(z===null){for(;k<p.length;k++)z=h(b,p[k],x),z!==null&&(f=i(z,f,k),H===null?S=z:H.sibling=z,H=z);return Fe&&il(b,k),S}for(z=a(z);k<p.length;k++)q=v(z,b,k,p[k],x),q!==null&&(e&&q.alternate!==null&&z.delete(q.key===null?k:q.key),f=i(q,f,k),H===null?S=q:H.sibling=q,H=q);return e&&z.forEach(function(Se){return t(b,Se)}),Fe&&il(b,k),S}function T(b,f,p,x){if(p==null)throw Error(_(151));for(var S=null,H=null,z=f,k=f=0,q=null,V=p.next();z!==null&&!V.done;k++,V=p.next()){z.index>k?(q=z,z=null):q=z.sibling;var Se=m(b,z,V.value,x);if(Se===null){z===null&&(z=q);break}e&&z&&Se.alternate===null&&t(b,z),f=i(Se,f,k),H===null?S=Se:H.sibling=Se,H=Se,z=q}if(V.done)return n(b,z),Fe&&il(b,k),S;if(z===null){for(;!V.done;k++,V=p.next())V=h(b,V.value,x),V!==null&&(f=i(V,f,k),H===null?S=V:H.sibling=V,H=V);return Fe&&il(b,k),S}for(z=a(z);!V.done;k++,V=p.next())V=v(z,b,k,V.value,x),V!==null&&(e&&V.alternate!==null&&z.delete(V.key===null?k:V.key),f=i(V,f,k),H===null?S=V:H.sibling=V,H=V);return e&&z.forEach(function(J){return t(b,J)}),Fe&&il(b,k),S}function B(b,f,p,x){if(typeof p=="object"&&p!==null&&p.type===Ii&&p.key===null&&(p=p.props.children),typeof p=="object"&&p!==null){switch(p.$$typeof){case yr:e:{for(var S=p.key;f!==null;){if(f.key===S){if(S=p.type,S===Ii){if(f.tag===7){n(b,f.sibling),x=l(f,p.props.children),x.return=b,b=x;break e}}else if(f.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===_l&&hi(S)===f.type){n(b,f.sibling),x=l(f,p.props),uu(x,p),x.return=b,b=x;break e}n(b,f);break}else t(b,f);f=f.sibling}p.type===Ii?(x=gi(p.props.children,b.mode,x,p.key),x.return=b,b=x):(x=qr(p.type,p.key,p.props,null,b.mode,x),uu(x,p),x.return=b,b=x)}return o(b);case du:e:{for(S=p.key;f!==null;){if(f.key===S)if(f.tag===4&&f.stateNode.containerInfo===p.containerInfo&&f.stateNode.implementation===p.implementation){n(b,f.sibling),x=l(f,p.children||[]),x.return=b,b=x;break e}else{n(b,f);break}else t(b,f);f=f.sibling}x=kc(p,b.mode,x),x.return=b,b=x}return o(b);case _l:return p=hi(p),B(b,f,p,x)}if(hu(p))return E(b,f,p,x);if(iu(p)){if(S=iu(p),typeof S!="function")throw Error(_(150));return p=S.call(p),T(b,f,p,x)}if(typeof p.then=="function")return B(b,f,Cr(p),x);if(p.$$typeof===ul)return B(b,f,Ar(b,p),x);zr(b,p)}return typeof p=="string"&&p!==""||typeof p=="number"||typeof p=="bigint"?(p=""+p,f!==null&&f.tag===6?(n(b,f.sibling),x=l(f,p),x.return=b,b=x):(n(b,f),x=Gc(p,b.mode,x),x.return=b,b=x),o(b)):n(b,f)}return function(b,f,p,x){try{Nu=0;var S=B(b,f,p,x);return go=null,S}catch(z){if(z===Bo||z===Bs)throw z;var H=jn(29,z,null,b.mode);return H.lanes=x,H.return=b,H}}}var wi=Mp(!0),Tp=Mp(!1),Bl=!1;function Sd(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Cf(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function jl(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Ql(e,t,n){var a=e.updateQueue;if(a===null)return null;if(a=a.shared,(Ie&2)!==0){var l=a.pending;return l===null?t.next=t:(t.next=l.next,l.next=t),a.pending=t,t=ls(e),gp(e,null,n),t}return _s(e,a,t,n),ls(e)}function Su(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194048)!==0)){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,Ym(e,n)}}function Xc(e,t){var n=e.updateQueue,a=e.alternate;if(a!==null&&(a=a.updateQueue,n===a)){var l=null,i=null;if(n=n.firstBaseUpdate,n!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};i===null?l=i=o:i=i.next=o,n=n.next}while(n!==null);i===null?l=i=t:i=i.next=t}else l=i=t;n={baseState:a.baseState,firstBaseUpdate:l,lastBaseUpdate:i,shared:a.shared,callbacks:a.callbacks},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var zf=!1;function wu(){if(zf){var e=po;if(e!==null)throw e}}function Eu(e,t,n,a){zf=!1;var l=e.updateQueue;Bl=!1;var i=l.firstBaseUpdate,o=l.lastBaseUpdate,u=l.shared.pending;if(u!==null){l.shared.pending=null;var r=u,s=r.next;r.next=null,o===null?i=s:o.next=s,o=r;var d=e.alternate;d!==null&&(d=d.updateQueue,u=d.lastBaseUpdate,u!==o&&(u===null?d.firstBaseUpdate=s:u.next=s,d.lastBaseUpdate=r))}if(i!==null){var h=l.baseState;o=0,d=s=r=null,u=i;do{var m=u.lane&-536870913,v=m!==u.lane;if(v?(He&m)===m:(a&m)===m){m!==0&&m===wo&&(zf=!0),d!==null&&(d=d.next={lane:0,tag:u.tag,payload:u.payload,callback:null,next:null});e:{var E=e,T=u;m=t;var B=n;switch(T.tag){case 1:if(E=T.payload,typeof E=="function"){h=E.call(B,h,m);break e}h=E;break e;case 3:E.flags=E.flags&-65537|128;case 0:if(E=T.payload,m=typeof E=="function"?E.call(B,h,m):E,m==null)break e;h=St({},h,m);break e;case 2:Bl=!0}}m=u.callback,m!==null&&(e.flags|=64,v&&(e.flags|=8192),v=l.callbacks,v===null?l.callbacks=[m]:v.push(m))}else v={lane:m,tag:u.tag,payload:u.payload,callback:u.callback,next:null},d===null?(s=d=v,r=h):d=d.next=v,o|=m;if(u=u.next,u===null){if(u=l.shared.pending,u===null)break;v=u,u=v.next,v.next=null,l.lastBaseUpdate=v,l.shared.pending=null}}while(!0);d===null&&(r=h),l.baseState=r,l.firstBaseUpdate=s,l.lastBaseUpdate=d,i===null&&(l.shared.lanes=0),ti|=o,e.lanes=o,e.memoizedState=h}}function Rp(e,t){if(typeof e!="function")throw Error(_(191,e));e.call(t)}function Ap(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)Rp(n[e],t)}var Eo=Ua(null),rs=Ua(0);function N0(e,t){e=bl,mt(rs,e),mt(Eo,t),bl=e|t.baseLanes}function Lf(){mt(rs,bl),mt(Eo,Eo.current)}function wd(){bl=rs.current,It(Eo),It(rs)}var Pn=Ua(null),ca=null;function Ul(e){var t=e.alternate;mt(Nt,Nt.current&1),mt(Pn,e),ca===null&&(t===null||Eo.current!==null||t.memoizedState!==null)&&(ca=e)}function Df(e){mt(Nt,Nt.current),mt(Pn,e),ca===null&&(ca=e)}function Cp(e){e.tag===22?(mt(Nt,Nt.current),mt(Pn,e),ca===null&&(ca=e)):Nl(e)}function Nl(){mt(Nt,Nt.current),mt(Pn,Pn.current)}function Vn(e){It(Pn),ca===e&&(ca=null),It(Nt)}var Nt=Ua(0);function ss(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||$f(n)||Jf(n)))return t}else if(t.tag===19&&(t.memoizedProps.revealOrder==="forwards"||t.memoizedProps.revealOrder==="backwards"||t.memoizedProps.revealOrder==="unstable_legacy-backwards"||t.memoizedProps.revealOrder==="together")){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var ml=0,Le=null,ut=null,Xt=null,cs=!1,bo=!1,Ei=!1,fs=0,Gu=0,vo=null,wy=0;function _t(){throw Error(_(321))}function Ed(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Jn(e[n],t[n]))return!1;return!0}function Md(e,t,n,a,l,i){return ml=i,Le=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,xe.H=e===null||e.memoizedState===null?ig:Ud,Ei=!1,i=n(a,l),Ei=!1,bo&&(i=Lp(t,n,a,l)),zp(e),i}function zp(e){xe.H=ku;var t=ut!==null&&ut.next!==null;if(ml=0,Xt=ut=Le=null,cs=!1,Gu=0,vo=null,t)throw Error(_(300));e===null||Yt||(e=e.dependencies,e!==null&&os(e)&&(Yt=!0))}function Lp(e,t,n,a){Le=e;var l=0;do{if(bo&&(vo=null),Gu=0,bo=!1,25<=l)throw Error(_(301));if(l+=1,Xt=ut=null,e.updateQueue!=null){var i=e.updateQueue;i.lastEffect=null,i.events=null,i.stores=null,i.memoCache!=null&&(i.memoCache.index=0)}xe.H=og,i=t(n,a)}while(bo);return i}function Ey(){var e=xe.H,t=e.useState()[0];return t=typeof t.then=="function"?Ju(t):t,e=e.useState()[0],(ut!==null?ut.memoizedState:null)!==e&&(Le.flags|=1024),t}function Td(){var e=fs!==0;return fs=0,e}function Rd(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function Ad(e){if(cs){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}cs=!1}ml=0,Xt=ut=Le=null,bo=!1,Gu=fs=0,vo=null}function Cn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Xt===null?Le.memoizedState=Xt=e:Xt=Xt.next=e,Xt}function Gt(){if(ut===null){var e=Le.alternate;e=e!==null?e.memoizedState:null}else e=ut.next;var t=Xt===null?Le.memoizedState:Xt.next;if(t!==null)Xt=t,ut=e;else{if(e===null)throw Le.alternate===null?Error(_(467)):Error(_(310));ut=e,e={memoizedState:ut.memoizedState,baseState:ut.baseState,baseQueue:ut.baseQueue,queue:ut.queue,next:null},Xt===null?Le.memoizedState=Xt=e:Xt=Xt.next=e}return Xt}function Os(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Ju(e){var t=Gu;return Gu+=1,vo===null&&(vo=[]),e=Ep(vo,e,t),t=Le,(Xt===null?t.memoizedState:Xt.next)===null&&(t=t.alternate,xe.H=t===null||t.memoizedState===null?ig:Ud),e}function Us(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return Ju(e);if(e.$$typeof===ul)return un(e)}throw Error(_(438,String(e)))}function Cd(e){var t=null,n=Le.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var a=Le.alternate;a!==null&&(a=a.updateQueue,a!==null&&(a=a.memoCache,a!=null&&(t={data:a.data.map(function(l){return l.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),n===null&&(n=Os(),Le.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),a=0;a<e;a++)n[a]=rv;return t.index++,n}function pl(e,t){return typeof t=="function"?t(e):t}function Yr(e){var t=Gt();return zd(t,ut,e)}function zd(e,t,n){var a=e.queue;if(a===null)throw Error(_(311));a.lastRenderedReducer=n;var l=e.baseQueue,i=a.pending;if(i!==null){if(l!==null){var o=l.next;l.next=i.next,i.next=o}t.baseQueue=l=i,a.pending=null}if(i=e.baseState,l===null)e.memoizedState=i;else{t=l.next;var u=o=null,r=null,s=t,d=!1;do{var h=s.lane&-536870913;if(h!==s.lane?(He&h)===h:(ml&h)===h){var m=s.revertLane;if(m===0)r!==null&&(r=r.next={lane:0,revertLane:0,gesture:null,action:s.action,hasEagerState:s.hasEagerState,eagerState:s.eagerState,next:null}),h===wo&&(d=!0);else if((ml&m)===m){s=s.next,m===wo&&(d=!0);continue}else h={lane:0,revertLane:s.revertLane,gesture:null,action:s.action,hasEagerState:s.hasEagerState,eagerState:s.eagerState,next:null},r===null?(u=r=h,o=i):r=r.next=h,Le.lanes|=m,ti|=m;h=s.action,Ei&&n(i,h),i=s.hasEagerState?s.eagerState:n(i,h)}else m={lane:h,revertLane:s.revertLane,gesture:s.gesture,action:s.action,hasEagerState:s.hasEagerState,eagerState:s.eagerState,next:null},r===null?(u=r=m,o=i):r=r.next=m,Le.lanes|=h,ti|=h;s=s.next}while(s!==null&&s!==t);if(r===null?o=i:r.next=u,!Jn(i,e.memoizedState)&&(Yt=!0,d&&(n=po,n!==null)))throw n;e.memoizedState=i,e.baseState=o,e.baseQueue=r,a.lastRenderedState=i}return l===null&&(a.lanes=0),[e.memoizedState,a.dispatch]}function qc(e){var t=Gt(),n=t.queue;if(n===null)throw Error(_(311));n.lastRenderedReducer=e;var a=n.dispatch,l=n.pending,i=t.memoizedState;if(l!==null){n.pending=null;var o=l=l.next;do i=e(i,o.action),o=o.next;while(o!==l);Jn(i,t.memoizedState)||(Yt=!0),t.memoizedState=i,t.baseQueue===null&&(t.baseState=i),n.lastRenderedState=i}return[i,a]}function Dp(e,t,n){var a=Le,l=Gt(),i=Fe;if(i){if(n===void 0)throw Error(_(407));n=n()}else n=t();var o=!Jn((ut||l).memoizedState,n);if(o&&(l.memoizedState=n,Yt=!0),l=l.queue,Ld(Op.bind(null,a,l,e),[e]),l.getSnapshot!==t||o||Xt!==null&&Xt.memoizedState.tag&1){if(a.flags|=2048,Mo(9,{destroy:void 0},Bp.bind(null,a,l,n,t),null),ft===null)throw Error(_(349));i||(ml&127)!==0||_p(a,t,n)}return n}function _p(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=Le.updateQueue,t===null?(t=Os(),Le.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Bp(e,t,n,a){t.value=n,t.getSnapshot=a,Up(t)&&Np(e)}function Op(e,t,n){return n(function(){Up(t)&&Np(e)})}function Up(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Jn(e,n)}catch{return!0}}function Np(e){var t=Ci(e,2);t!==null&&Gn(t,e,2)}function _f(e){var t=Cn();if(typeof e=="function"){var n=e;if(e=n(),Ei){kl(!0);try{n()}finally{kl(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:pl,lastRenderedState:e},t}function Gp(e,t,n,a){return e.baseState=n,zd(e,ut,typeof a=="function"?a:pl)}function My(e,t,n,a,l){if(Gs(e))throw Error(_(485));if(e=t.action,e!==null){var i={payload:l,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(o){i.listeners.push(o)}};xe.T!==null?n(!0):i.isTransition=!1,a(i),n=t.pending,n===null?(i.next=t.pending=i,kp(t,i)):(i.next=n.next,t.pending=n.next=i)}}function kp(e,t){var n=t.action,a=t.payload,l=e.state;if(t.isTransition){var i=xe.T,o={};xe.T=o;try{var u=n(l,a),r=xe.S;r!==null&&r(o,u),G0(e,t,u)}catch(s){Bf(e,t,s)}finally{i!==null&&o.types!==null&&(i.types=o.types),xe.T=i}}else try{i=n(l,a),G0(e,t,i)}catch(s){Bf(e,t,s)}}function G0(e,t,n){n!==null&&typeof n=="object"&&typeof n.then=="function"?n.then(function(a){k0(e,t,a)},function(a){return Bf(e,t,a)}):k0(e,t,n)}function k0(e,t,n){t.status="fulfilled",t.value=n,Hp(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,kp(e,n)))}function Bf(e,t,n){var a=e.pending;if(e.pending=null,a!==null){a=a.next;do t.status="rejected",t.reason=n,Hp(t),t=t.next;while(t!==a)}e.action=null}function Hp(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function Xp(e,t){return t}function H0(e,t){if(Fe){var n=ft.formState;if(n!==null){e:{var a=Le;if(Fe){if(xt){t:{for(var l=xt,i=sa;l.nodeType!==8;){if(!i){l=null;break t}if(l=fa(l.nextSibling),l===null){l=null;break t}}i=l.data,l=i==="F!"||i==="F"?l:null}if(l){xt=fa(l.nextSibling),a=l.data==="F!";break e}}Il(a)}a=!1}a&&(t=n[0])}}return n=Cn(),n.memoizedState=n.baseState=t,a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Xp,lastRenderedState:t},n.queue=a,n=ng.bind(null,Le,a),a.dispatch=n,a=_f(!1),i=Od.bind(null,Le,!1,a.queue),a=Cn(),l={state:t,dispatch:null,action:e,pending:null},a.queue=l,n=My.bind(null,Le,l,i,n),l.dispatch=n,a.memoizedState=e,[t,n,!1]}function X0(e){var t=Gt();return qp(t,ut,e)}function qp(e,t,n){if(t=zd(e,t,Xp)[0],e=Yr(pl)[0],typeof t=="object"&&t!==null&&typeof t.then=="function")try{var a=Ju(t)}catch(o){throw o===Bo?Bs:o}else a=t;t=Gt();var l=t.queue,i=l.dispatch;return n!==t.memoizedState&&(Le.flags|=2048,Mo(9,{destroy:void 0},Ty.bind(null,l,n),null)),[a,i,e]}function Ty(e,t){e.action=t}function q0(e){var t=Gt(),n=ut;if(n!==null)return qp(t,n,e);Gt(),t=t.memoizedState,n=Gt();var a=n.queue.dispatch;return n.memoizedState=e,[t,a,!1]}function Mo(e,t,n,a){return e={tag:e,create:n,deps:a,inst:t,next:null},t=Le.updateQueue,t===null&&(t=Os(),Le.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(a=n.next,n.next=e,e.next=a,t.lastEffect=e),e}function Fp(){return Gt().memoizedState}function Vr(e,t,n,a){var l=Cn();Le.flags|=e,l.memoizedState=Mo(1|t,{destroy:void 0},n,a===void 0?null:a)}function Ns(e,t,n,a){var l=Gt();a=a===void 0?null:a;var i=l.memoizedState.inst;ut!==null&&a!==null&&Ed(a,ut.memoizedState.deps)?l.memoizedState=Mo(t,i,n,a):(Le.flags|=e,l.memoizedState=Mo(1|t,i,n,a))}function F0(e,t){Vr(8390656,8,e,t)}function Ld(e,t){Ns(2048,8,e,t)}function Ry(e){Le.flags|=4;var t=Le.updateQueue;if(t===null)t=Os(),Le.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function Yp(e){var t=Gt().memoizedState;return Ry({ref:t,nextImpl:e}),function(){if((Ie&2)!==0)throw Error(_(440));return t.impl.apply(void 0,arguments)}}function Vp(e,t){return Ns(4,2,e,t)}function jp(e,t){return Ns(4,4,e,t)}function Qp(e,t){if(typeof t=="function"){e=e();var n=t(e);return function(){typeof n=="function"?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function Wp(e,t,n){n=n!=null?n.concat([e]):null,Ns(4,4,Qp.bind(null,t,e),n)}function Dd(){}function Kp(e,t){var n=Gt();t=t===void 0?null:t;var a=n.memoizedState;return t!==null&&Ed(t,a[1])?a[0]:(n.memoizedState=[e,t],e)}function Zp(e,t){var n=Gt();t=t===void 0?null:t;var a=n.memoizedState;if(t!==null&&Ed(t,a[1]))return a[0];if(a=e(),Ei){kl(!0);try{e()}finally{kl(!1)}}return n.memoizedState=[a,t],a}function _d(e,t,n){return n===void 0||(ml&1073741824)!==0&&(He&261930)===0?e.memoizedState=t:(e.memoizedState=n,e=Gg(),Le.lanes|=e,ti|=e,n)}function $p(e,t,n,a){return Jn(n,t)?n:Eo.current!==null?(e=_d(e,n,a),Jn(e,t)||(Yt=!0),e):(ml&42)===0||(ml&1073741824)!==0&&(He&261930)===0?(Yt=!0,e.memoizedState=n):(e=Gg(),Le.lanes|=e,ti|=e,t)}function Jp(e,t,n,a,l){var i=et.p;et.p=i!==0&&8>i?i:8;var o=xe.T,u={};xe.T=u,Od(e,!1,t,n);try{var r=l(),s=xe.S;if(s!==null&&s(u,r),r!==null&&typeof r=="object"&&typeof r.then=="function"){var d=Sy(r,a);Mu(e,t,d,$n(e))}else Mu(e,t,a,$n(e))}catch(h){Mu(e,t,{then:function(){},status:"rejected",reason:h},$n())}finally{et.p=i,o!==null&&u.types!==null&&(o.types=u.types),xe.T=o}}function Ay(){}function Of(e,t,n,a){if(e.tag!==5)throw Error(_(476));var l=Pp(e).queue;Jp(e,l,t,pi,n===null?Ay:function(){return Ip(e),n(a)})}function Pp(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:pi,baseState:pi,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:pl,lastRenderedState:pi},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:pl,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function Ip(e){var t=Pp(e);t.next===null&&(t=e.alternate.memoizedState),Mu(e,t.next.queue,{},$n())}function Bd(){return un(qu)}function eg(){return Gt().memoizedState}function tg(){return Gt().memoizedState}function Cy(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=$n();e=jl(n);var a=Ql(t,e,n);a!==null&&(Gn(a,t,n),Su(a,t,n)),t={cache:vd()},e.payload=t;return}t=t.return}}function zy(e,t,n){var a=$n();n={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},Gs(e)?ag(t,n):(n=md(e,t,n,a),n!==null&&(Gn(n,e,a),lg(n,t,a)))}function ng(e,t,n){var a=$n();Mu(e,t,n,a)}function Mu(e,t,n,a){var l={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(Gs(e))ag(t,l);else{var i=e.alternate;if(e.lanes===0&&(i===null||i.lanes===0)&&(i=t.lastRenderedReducer,i!==null))try{var o=t.lastRenderedState,u=i(o,n);if(l.hasEagerState=!0,l.eagerState=u,Jn(u,o))return _s(e,t,l,0),ft===null&&Ds(),!1}catch{}if(n=md(e,t,l,a),n!==null)return Gn(n,e,a),lg(n,t,a),!0}return!1}function Od(e,t,n,a){if(a={lane:2,revertLane:Yd(),gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},Gs(e)){if(t)throw Error(_(479))}else t=md(e,n,a,2),t!==null&&Gn(t,e,2)}function Gs(e){var t=e.alternate;return e===Le||t!==null&&t===Le}function ag(e,t){bo=cs=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function lg(e,t,n){if((n&4194048)!==0){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,Ym(e,n)}}var ku={readContext:un,use:Us,useCallback:_t,useContext:_t,useEffect:_t,useImperativeHandle:_t,useLayoutEffect:_t,useInsertionEffect:_t,useMemo:_t,useReducer:_t,useRef:_t,useState:_t,useDebugValue:_t,useDeferredValue:_t,useTransition:_t,useSyncExternalStore:_t,useId:_t,useHostTransitionStatus:_t,useFormState:_t,useActionState:_t,useOptimistic:_t,useMemoCache:_t,useCacheRefresh:_t};ku.useEffectEvent=_t;var ig={readContext:un,use:Us,useCallback:function(e,t){return Cn().memoizedState=[e,t===void 0?null:t],e},useContext:un,useEffect:F0,useImperativeHandle:function(e,t,n){n=n!=null?n.concat([e]):null,Vr(4194308,4,Qp.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Vr(4194308,4,e,t)},useInsertionEffect:function(e,t){Vr(4,2,e,t)},useMemo:function(e,t){var n=Cn();t=t===void 0?null:t;var a=e();if(Ei){kl(!0);try{e()}finally{kl(!1)}}return n.memoizedState=[a,t],a},useReducer:function(e,t,n){var a=Cn();if(n!==void 0){var l=n(t);if(Ei){kl(!0);try{n(t)}finally{kl(!1)}}}else l=t;return a.memoizedState=a.baseState=l,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:l},a.queue=e,e=e.dispatch=zy.bind(null,Le,e),[a.memoizedState,e]},useRef:function(e){var t=Cn();return e={current:e},t.memoizedState=e},useState:function(e){e=_f(e);var t=e.queue,n=ng.bind(null,Le,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:Dd,useDeferredValue:function(e,t){var n=Cn();return _d(n,e,t)},useTransition:function(){var e=_f(!1);return e=Jp.bind(null,Le,e.queue,!0,!1),Cn().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var a=Le,l=Cn();if(Fe){if(n===void 0)throw Error(_(407));n=n()}else{if(n=t(),ft===null)throw Error(_(349));(He&127)!==0||_p(a,t,n)}l.memoizedState=n;var i={value:n,getSnapshot:t};return l.queue=i,F0(Op.bind(null,a,i,e),[e]),a.flags|=2048,Mo(9,{destroy:void 0},Bp.bind(null,a,i,n,t),null),n},useId:function(){var e=Cn(),t=ft.identifierPrefix;if(Fe){var n=_a,a=Da;n=(a&~(1<<32-Zn(a)-1)).toString(32)+n,t="_"+t+"R_"+n,n=fs++,0<n&&(t+="H"+n.toString(32)),t+="_"}else n=wy++,t="_"+t+"r_"+n.toString(32)+"_";return e.memoizedState=t},useHostTransitionStatus:Bd,useFormState:H0,useActionState:H0,useOptimistic:function(e){var t=Cn();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=Od.bind(null,Le,!0,n),n.dispatch=t,[e,t]},useMemoCache:Cd,useCacheRefresh:function(){return Cn().memoizedState=Cy.bind(null,Le)},useEffectEvent:function(e){var t=Cn(),n={impl:e};return t.memoizedState=n,function(){if((Ie&2)!==0)throw Error(_(440));return n.impl.apply(void 0,arguments)}}},Ud={readContext:un,use:Us,useCallback:Kp,useContext:un,useEffect:Ld,useImperativeHandle:Wp,useInsertionEffect:Vp,useLayoutEffect:jp,useMemo:Zp,useReducer:Yr,useRef:Fp,useState:function(){return Yr(pl)},useDebugValue:Dd,useDeferredValue:function(e,t){var n=Gt();return $p(n,ut.memoizedState,e,t)},useTransition:function(){var e=Yr(pl)[0],t=Gt().memoizedState;return[typeof e=="boolean"?e:Ju(e),t]},useSyncExternalStore:Dp,useId:eg,useHostTransitionStatus:Bd,useFormState:X0,useActionState:X0,useOptimistic:function(e,t){var n=Gt();return Gp(n,ut,e,t)},useMemoCache:Cd,useCacheRefresh:tg};Ud.useEffectEvent=Yp;var og={readContext:un,use:Us,useCallback:Kp,useContext:un,useEffect:Ld,useImperativeHandle:Wp,useInsertionEffect:Vp,useLayoutEffect:jp,useMemo:Zp,useReducer:qc,useRef:Fp,useState:function(){return qc(pl)},useDebugValue:Dd,useDeferredValue:function(e,t){var n=Gt();return ut===null?_d(n,e,t):$p(n,ut.memoizedState,e,t)},useTransition:function(){var e=qc(pl)[0],t=Gt().memoizedState;return[typeof e=="boolean"?e:Ju(e),t]},useSyncExternalStore:Dp,useId:eg,useHostTransitionStatus:Bd,useFormState:q0,useActionState:q0,useOptimistic:function(e,t){var n=Gt();return ut!==null?Gp(n,ut,e,t):(n.baseState=e,[e,n.queue.dispatch])},useMemoCache:Cd,useCacheRefresh:tg};og.useEffectEvent=Yp;function Fc(e,t,n,a){t=e.memoizedState,n=n(a,t),n=n==null?t:St({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var Uf={enqueueSetState:function(e,t,n){e=e._reactInternals;var a=$n(),l=jl(a);l.payload=t,n!=null&&(l.callback=n),t=Ql(e,l,a),t!==null&&(Gn(t,e,a),Su(t,e,a))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var a=$n(),l=jl(a);l.tag=1,l.payload=t,n!=null&&(l.callback=n),t=Ql(e,l,a),t!==null&&(Gn(t,e,a),Su(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=$n(),a=jl(n);a.tag=2,t!=null&&(a.callback=t),t=Ql(e,a,n),t!==null&&(Gn(t,e,n),Su(t,e,n))}};function Y0(e,t,n,a,l,i,o){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(a,i,o):t.prototype&&t.prototype.isPureReactComponent?!Bu(n,a)||!Bu(l,i):!0}function V0(e,t,n,a){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(n,a),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(n,a),t.state!==e&&Uf.enqueueReplaceState(t,t.state,null)}function Mi(e,t){var n=t;if("ref"in t){n={};for(var a in t)a!=="ref"&&(n[a]=t[a])}if(e=e.defaultProps){n===t&&(n=St({},n));for(var l in e)n[l]===void 0&&(n[l]=e[l])}return n}function ug(e){as(e)}function rg(e){console.error(e)}function sg(e){as(e)}function ds(e,t){try{var n=e.onUncaughtError;n(t.value,{componentStack:t.stack})}catch(a){setTimeout(function(){throw a})}}function j0(e,t,n){try{var a=e.onCaughtError;a(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(l){setTimeout(function(){throw l})}}function Nf(e,t,n){return n=jl(n),n.tag=3,n.payload={element:null},n.callback=function(){ds(e,t)},n}function cg(e){return e=jl(e),e.tag=3,e}function fg(e,t,n,a){var l=n.type.getDerivedStateFromError;if(typeof l=="function"){var i=a.value;e.payload=function(){return l(i)},e.callback=function(){j0(t,n,a)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch=="function"&&(e.callback=function(){j0(t,n,a),typeof l!="function"&&(Wl===null?Wl=new Set([this]):Wl.add(this));var u=a.stack;this.componentDidCatch(a.value,{componentStack:u!==null?u:""})})}function Ly(e,t,n,a,l){if(n.flags|=32768,a!==null&&typeof a=="object"&&typeof a.then=="function"){if(t=n.alternate,t!==null&&_o(t,n,l,!0),n=Pn.current,n!==null){switch(n.tag){case 31:case 13:return ca===null?bs():n.alternate===null&&Bt===0&&(Bt=3),n.flags&=-257,n.flags|=65536,n.lanes=l,a===us?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([a]):t.add(a),Ic(e,a,l)),!1;case 22:return n.flags|=65536,a===us?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([a])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([a]):n.add(a)),Ic(e,a,l)),!1}throw Error(_(435,n.tag))}return Ic(e,a,l),bs(),!1}if(Fe)return t=Pn.current,t!==null?((t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=l,a!==Ef&&(e=Error(_(422),{cause:a}),Uu(ra(e,n)))):(a!==Ef&&(t=Error(_(423),{cause:a}),Uu(ra(t,n))),e=e.current.alternate,e.flags|=65536,l&=-l,e.lanes|=l,a=ra(a,n),l=Nf(e.stateNode,a,l),Xc(e,l),Bt!==4&&(Bt=2)),!1;var i=Error(_(520),{cause:a});if(i=ra(i,n),Au===null?Au=[i]:Au.push(i),Bt!==4&&(Bt=2),t===null)return!0;a=ra(a,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=l&-l,n.lanes|=e,e=Nf(n.stateNode,a,e),Xc(n,e),!1;case 1:if(t=n.type,i=n.stateNode,(n.flags&128)===0&&(typeof t.getDerivedStateFromError=="function"||i!==null&&typeof i.componentDidCatch=="function"&&(Wl===null||!Wl.has(i))))return n.flags|=65536,l&=-l,n.lanes|=l,l=cg(l),fg(l,e,n,a),Xc(n,l),!1}n=n.return}while(n!==null);return!1}var Nd=Error(_(461)),Yt=!1;function an(e,t,n,a){t.child=e===null?Tp(t,null,n,a):wi(t,e.child,n,a)}function Q0(e,t,n,a,l){n=n.render;var i=t.ref;if("ref"in a){var o={};for(var u in a)u!=="ref"&&(o[u]=a[u])}else o=a;return Si(t),a=Md(e,t,n,o,i,l),u=Td(),e!==null&&!Yt?(Rd(e,t,l),gl(e,t,l)):(Fe&&u&&gd(t),t.flags|=1,an(e,t,a,l),t.child)}function W0(e,t,n,a,l){if(e===null){var i=n.type;return typeof i=="function"&&!pd(i)&&i.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=i,dg(e,t,i,a,l)):(e=qr(n.type,null,a,t,t.mode,l),e.ref=t.ref,e.return=t,t.child=e)}if(i=e.child,!Gd(e,l)){var o=i.memoizedProps;if(n=n.compare,n=n!==null?n:Bu,n(o,a)&&e.ref===t.ref)return gl(e,t,l)}return t.flags|=1,e=cl(i,a),e.ref=t.ref,e.return=t,t.child=e}function dg(e,t,n,a,l){if(e!==null){var i=e.memoizedProps;if(Bu(i,a)&&e.ref===t.ref)if(Yt=!1,t.pendingProps=a=i,Gd(e,l))(e.flags&131072)!==0&&(Yt=!0);else return t.lanes=e.lanes,gl(e,t,l)}return Gf(e,t,n,a,l)}function hg(e,t,n,a){var l=a.children,i=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.mode==="hidden"){if((t.flags&128)!==0){if(i=i!==null?i.baseLanes|n:n,e!==null){for(a=t.child=e.child,l=0;a!==null;)l=l|a.lanes|a.childLanes,a=a.sibling;a=l&~i}else a=0,t.child=null;return K0(e,t,i,n,a)}if((n&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Fr(t,i!==null?i.cachePool:null),i!==null?N0(t,i):Lf(),Cp(t);else return a=t.lanes=536870912,K0(e,t,i!==null?i.baseLanes|n:n,n,a)}else i!==null?(Fr(t,i.cachePool),N0(t,i),Nl(t),t.memoizedState=null):(e!==null&&Fr(t,null),Lf(),Nl(t));return an(e,t,l,n),t.child}function pu(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function K0(e,t,n,a,l){var i=yd();return i=i===null?null:{parent:Ft._currentValue,pool:i},t.memoizedState={baseLanes:n,cachePool:i},e!==null&&Fr(t,null),Lf(),Cp(t),e!==null&&_o(e,t,a,!0),t.childLanes=l,null}function jr(e,t){return t=hs({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function Z0(e,t,n){return wi(t,e.child,null,n),e=jr(t,t.pendingProps),e.flags|=2,Vn(t),t.memoizedState=null,e}function Dy(e,t,n){var a=t.pendingProps,l=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(Fe){if(a.mode==="hidden")return e=jr(t,a),t.lanes=536870912,pu(null,e);if(Df(t),(e=xt)?(e=ib(e,sa),e=e!==null&&e.data==="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Pl!==null?{id:Da,overflow:_a}:null,retryLane:536870912,hydrationErrors:null},n=vp(e),n.return=t,t.child=n,on=t,xt=null)):e=null,e===null)throw Il(t);return t.lanes=536870912,null}return jr(t,a)}var i=e.memoizedState;if(i!==null){var o=i.dehydrated;if(Df(t),l)if(t.flags&256)t.flags&=-257,t=Z0(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(_(558));else if(Yt||_o(e,t,n,!1),l=(n&e.childLanes)!==0,Yt||l){if(a=ft,a!==null&&(o=Vm(a,n),o!==0&&o!==i.retryLane))throw i.retryLane=o,Ci(e,o),Gn(a,e,o),Nd;bs(),t=Z0(e,t,n)}else e=i.treeContext,xt=fa(o.nextSibling),on=t,Fe=!0,Vl=null,sa=!1,e!==null&&xp(t,e),t=jr(t,a),t.flags|=4096;return t}return e=cl(e.child,{mode:a.mode,children:a.children}),e.ref=t.ref,t.child=e,e.return=t,e}function Qr(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!="function"&&typeof n!="object")throw Error(_(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function Gf(e,t,n,a,l){return Si(t),n=Md(e,t,n,a,void 0,l),a=Td(),e!==null&&!Yt?(Rd(e,t,l),gl(e,t,l)):(Fe&&a&&gd(t),t.flags|=1,an(e,t,n,l),t.child)}function $0(e,t,n,a,l,i){return Si(t),t.updateQueue=null,n=Lp(t,a,n,l),zp(e),a=Td(),e!==null&&!Yt?(Rd(e,t,i),gl(e,t,i)):(Fe&&a&&gd(t),t.flags|=1,an(e,t,n,i),t.child)}function J0(e,t,n,a,l){if(Si(t),t.stateNode===null){var i=uo,o=n.contextType;typeof o=="object"&&o!==null&&(i=un(o)),i=new n(a,i),t.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,i.updater=Uf,t.stateNode=i,i._reactInternals=t,i=t.stateNode,i.props=a,i.state=t.memoizedState,i.refs={},Sd(t),o=n.contextType,i.context=typeof o=="object"&&o!==null?un(o):uo,i.state=t.memoizedState,o=n.getDerivedStateFromProps,typeof o=="function"&&(Fc(t,n,o,a),i.state=t.memoizedState),typeof n.getDerivedStateFromProps=="function"||typeof i.getSnapshotBeforeUpdate=="function"||typeof i.UNSAFE_componentWillMount!="function"&&typeof i.componentWillMount!="function"||(o=i.state,typeof i.componentWillMount=="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount=="function"&&i.UNSAFE_componentWillMount(),o!==i.state&&Uf.enqueueReplaceState(i,i.state,null),Eu(t,a,i,l),wu(),i.state=t.memoizedState),typeof i.componentDidMount=="function"&&(t.flags|=4194308),a=!0}else if(e===null){i=t.stateNode;var u=t.memoizedProps,r=Mi(n,u);i.props=r;var s=i.context,d=n.contextType;o=uo,typeof d=="object"&&d!==null&&(o=un(d));var h=n.getDerivedStateFromProps;d=typeof h=="function"||typeof i.getSnapshotBeforeUpdate=="function",u=t.pendingProps!==u,d||typeof i.UNSAFE_componentWillReceiveProps!="function"&&typeof i.componentWillReceiveProps!="function"||(u||s!==o)&&V0(t,i,a,o),Bl=!1;var m=t.memoizedState;i.state=m,Eu(t,a,i,l),wu(),s=t.memoizedState,u||m!==s||Bl?(typeof h=="function"&&(Fc(t,n,h,a),s=t.memoizedState),(r=Bl||Y0(t,n,r,a,m,s,o))?(d||typeof i.UNSAFE_componentWillMount!="function"&&typeof i.componentWillMount!="function"||(typeof i.componentWillMount=="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount=="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount=="function"&&(t.flags|=4194308)):(typeof i.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=a,t.memoizedState=s),i.props=a,i.state=s,i.context=o,a=r):(typeof i.componentDidMount=="function"&&(t.flags|=4194308),a=!1)}else{i=t.stateNode,Cf(e,t),o=t.memoizedProps,d=Mi(n,o),i.props=d,h=t.pendingProps,m=i.context,s=n.contextType,r=uo,typeof s=="object"&&s!==null&&(r=un(s)),u=n.getDerivedStateFromProps,(s=typeof u=="function"||typeof i.getSnapshotBeforeUpdate=="function")||typeof i.UNSAFE_componentWillReceiveProps!="function"&&typeof i.componentWillReceiveProps!="function"||(o!==h||m!==r)&&V0(t,i,a,r),Bl=!1,m=t.memoizedState,i.state=m,Eu(t,a,i,l),wu();var v=t.memoizedState;o!==h||m!==v||Bl||e!==null&&e.dependencies!==null&&os(e.dependencies)?(typeof u=="function"&&(Fc(t,n,u,a),v=t.memoizedState),(d=Bl||Y0(t,n,d,a,m,v,r)||e!==null&&e.dependencies!==null&&os(e.dependencies))?(s||typeof i.UNSAFE_componentWillUpdate!="function"&&typeof i.componentWillUpdate!="function"||(typeof i.componentWillUpdate=="function"&&i.componentWillUpdate(a,v,r),typeof i.UNSAFE_componentWillUpdate=="function"&&i.UNSAFE_componentWillUpdate(a,v,r)),typeof i.componentDidUpdate=="function"&&(t.flags|=4),typeof i.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof i.componentDidUpdate!="function"||o===e.memoizedProps&&m===e.memoizedState||(t.flags|=4),typeof i.getSnapshotBeforeUpdate!="function"||o===e.memoizedProps&&m===e.memoizedState||(t.flags|=1024),t.memoizedProps=a,t.memoizedState=v),i.props=a,i.state=v,i.context=r,a=d):(typeof i.componentDidUpdate!="function"||o===e.memoizedProps&&m===e.memoizedState||(t.flags|=4),typeof i.getSnapshotBeforeUpdate!="function"||o===e.memoizedProps&&m===e.memoizedState||(t.flags|=1024),a=!1)}return i=a,Qr(e,t),a=(t.flags&128)!==0,i||a?(i=t.stateNode,n=a&&typeof n.getDerivedStateFromError!="function"?null:i.render(),t.flags|=1,e!==null&&a?(t.child=wi(t,e.child,null,l),t.child=wi(t,null,n,l)):an(e,t,n,l),t.memoizedState=i.state,e=t.child):e=gl(e,t,l),e}function P0(e,t,n,a){return xi(),t.flags|=256,an(e,t,n,a),t.child}var Yc={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Vc(e){return{baseLanes:e,cachePool:wp()}}function jc(e,t,n){return e=e!==null?e.childLanes&~n:0,t&&(e|=Qn),e}function mg(e,t,n){var a=t.pendingProps,l=!1,i=(t.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(Nt.current&2)!==0),o&&(l=!0,t.flags&=-129),o=(t.flags&32)!==0,t.flags&=-33,e===null){if(Fe){if(l?Ul(t):Nl(t),(e=xt)?(e=ib(e,sa),e=e!==null&&e.data!=="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Pl!==null?{id:Da,overflow:_a}:null,retryLane:536870912,hydrationErrors:null},n=vp(e),n.return=t,t.child=n,on=t,xt=null)):e=null,e===null)throw Il(t);return Jf(e)?t.lanes=32:t.lanes=536870912,null}var u=a.children;return a=a.fallback,l?(Nl(t),l=t.mode,u=hs({mode:"hidden",children:u},l),a=gi(a,l,n,null),u.return=t,a.return=t,u.sibling=a,t.child=u,a=t.child,a.memoizedState=Vc(n),a.childLanes=jc(e,o,n),t.memoizedState=Yc,pu(null,a)):(Ul(t),kf(t,u))}var r=e.memoizedState;if(r!==null&&(u=r.dehydrated,u!==null)){if(i)t.flags&256?(Ul(t),t.flags&=-257,t=Qc(e,t,n)):t.memoizedState!==null?(Nl(t),t.child=e.child,t.flags|=128,t=null):(Nl(t),u=a.fallback,l=t.mode,a=hs({mode:"visible",children:a.children},l),u=gi(u,l,n,null),u.flags|=2,a.return=t,u.return=t,a.sibling=u,t.child=a,wi(t,e.child,null,n),a=t.child,a.memoizedState=Vc(n),a.childLanes=jc(e,o,n),t.memoizedState=Yc,t=pu(null,a));else if(Ul(t),Jf(u)){if(o=u.nextSibling&&u.nextSibling.dataset,o)var s=o.dgst;o=s,a=Error(_(419)),a.stack="",a.digest=o,Uu({value:a,source:null,stack:null}),t=Qc(e,t,n)}else if(Yt||_o(e,t,n,!1),o=(n&e.childLanes)!==0,Yt||o){if(o=ft,o!==null&&(a=Vm(o,n),a!==0&&a!==r.retryLane))throw r.retryLane=a,Ci(e,a),Gn(o,e,a),Nd;$f(u)||bs(),t=Qc(e,t,n)}else $f(u)?(t.flags|=192,t.child=e.child,t=null):(e=r.treeContext,xt=fa(u.nextSibling),on=t,Fe=!0,Vl=null,sa=!1,e!==null&&xp(t,e),t=kf(t,a.children),t.flags|=4096);return t}return l?(Nl(t),u=a.fallback,l=t.mode,r=e.child,s=r.sibling,a=cl(r,{mode:"hidden",children:a.children}),a.subtreeFlags=r.subtreeFlags&65011712,s!==null?u=cl(s,u):(u=gi(u,l,n,null),u.flags|=2),u.return=t,a.return=t,a.sibling=u,t.child=a,pu(null,a),a=t.child,u=e.child.memoizedState,u===null?u=Vc(n):(l=u.cachePool,l!==null?(r=Ft._currentValue,l=l.parent!==r?{parent:r,pool:r}:l):l=wp(),u={baseLanes:u.baseLanes|n,cachePool:l}),a.memoizedState=u,a.childLanes=jc(e,o,n),t.memoizedState=Yc,pu(e.child,a)):(Ul(t),n=e.child,e=n.sibling,n=cl(n,{mode:"visible",children:a.children}),n.return=t,n.sibling=null,e!==null&&(o=t.deletions,o===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n)}function kf(e,t){return t=hs({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function hs(e,t){return e=jn(22,e,null,t),e.lanes=0,e}function Qc(e,t,n){return wi(t,e.child,null,n),e=kf(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function I0(e,t,n){e.lanes|=t;var a=e.alternate;a!==null&&(a.lanes|=t),Tf(e.return,t,n)}function Wc(e,t,n,a,l,i){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:a,tail:n,tailMode:l,treeForkCount:i}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=a,o.tail=n,o.tailMode=l,o.treeForkCount=i)}function pg(e,t,n){var a=t.pendingProps,l=a.revealOrder,i=a.tail;a=a.children;var o=Nt.current,u=(o&2)!==0;if(u?(o=o&1|2,t.flags|=128):o&=1,mt(Nt,o),an(e,t,a,n),a=Fe?Ou:0,!u&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&I0(e,n,t);else if(e.tag===19)I0(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(l){case"forwards":for(n=t.child,l=null;n!==null;)e=n.alternate,e!==null&&ss(e)===null&&(l=n),n=n.sibling;n=l,n===null?(l=t.child,t.child=null):(l=n.sibling,n.sibling=null),Wc(t,!1,l,n,i,a);break;case"backwards":case"unstable_legacy-backwards":for(n=null,l=t.child,t.child=null;l!==null;){if(e=l.alternate,e!==null&&ss(e)===null){t.child=l;break}e=l.sibling,l.sibling=n,n=l,l=e}Wc(t,!0,n,null,i,a);break;case"together":Wc(t,!1,null,null,void 0,a);break;default:t.memoizedState=null}return t.child}function gl(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),ti|=t.lanes,(n&t.childLanes)===0)if(e!==null){if(_o(e,t,n,!1),(n&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error(_(153));if(t.child!==null){for(e=t.child,n=cl(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=cl(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Gd(e,t){return(e.lanes&t)!==0?!0:(e=e.dependencies,!!(e!==null&&os(e)))}function _y(e,t,n){switch(t.tag){case 3:Ir(t,t.stateNode.containerInfo),Ol(t,Ft,e.memoizedState.cache),xi();break;case 27:case 5:df(t);break;case 4:Ir(t,t.stateNode.containerInfo);break;case 10:Ol(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,Df(t),null;break;case 13:var a=t.memoizedState;if(a!==null)return a.dehydrated!==null?(Ul(t),t.flags|=128,null):(n&t.child.childLanes)!==0?mg(e,t,n):(Ul(t),e=gl(e,t,n),e!==null?e.sibling:null);Ul(t);break;case 19:var l=(e.flags&128)!==0;if(a=(n&t.childLanes)!==0,a||(_o(e,t,n,!1),a=(n&t.childLanes)!==0),l){if(a)return pg(e,t,n);t.flags|=128}if(l=t.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),mt(Nt,Nt.current),a)break;return null;case 22:return t.lanes=0,hg(e,t,n,t.pendingProps);case 24:Ol(t,Ft,e.memoizedState.cache)}return gl(e,t,n)}function gg(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps)Yt=!0;else{if(!Gd(e,n)&&(t.flags&128)===0)return Yt=!1,_y(e,t,n);Yt=(e.flags&131072)!==0}else Yt=!1,Fe&&(t.flags&1048576)!==0&&yp(t,Ou,t.index);switch(t.lanes=0,t.tag){case 16:e:{var a=t.pendingProps;if(e=hi(t.elementType),t.type=e,typeof e=="function")pd(e)?(a=Mi(e,a),t.tag=1,t=J0(null,t,e,a,n)):(t.tag=0,t=Gf(null,t,e,a,n));else{if(e!=null){var l=e.$$typeof;if(l===td){t.tag=11,t=Q0(null,t,e,a,n);break e}else if(l===nd){t.tag=14,t=W0(null,t,e,a,n);break e}}throw t=cf(e)||e,Error(_(306,t,""))}}return t;case 0:return Gf(e,t,t.type,t.pendingProps,n);case 1:return a=t.type,l=Mi(a,t.pendingProps),J0(e,t,a,l,n);case 3:e:{if(Ir(t,t.stateNode.containerInfo),e===null)throw Error(_(387));a=t.pendingProps;var i=t.memoizedState;l=i.element,Cf(e,t),Eu(t,a,null,n);var o=t.memoizedState;if(a=o.cache,Ol(t,Ft,a),a!==i.cache&&Rf(t,[Ft],n,!0),wu(),a=o.element,i.isDehydrated)if(i={element:a,isDehydrated:!1,cache:o.cache},t.updateQueue.baseState=i,t.memoizedState=i,t.flags&256){t=P0(e,t,a,n);break e}else if(a!==l){l=ra(Error(_(424)),t),Uu(l),t=P0(e,t,a,n);break e}else for(e=t.stateNode.containerInfo,e.nodeType===9?e=e.body:e=e.nodeName==="HTML"?e.ownerDocument.body:e,xt=fa(e.firstChild),on=t,Fe=!0,Vl=null,sa=!0,n=Tp(t,null,a,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling;else{if(xi(),a===l){t=gl(e,t,n);break e}an(e,t,a,n)}t=t.child}return t;case 26:return Qr(e,t),e===null?(n=Sm(t.type,null,t.pendingProps,null))?t.memoizedState=n:Fe||(n=t.type,e=t.pendingProps,a=Ss(Yl.current).createElement(n),a[ln]=t,a[kn]=e,rn(a,n,e),Pt(a),t.stateNode=a):t.memoizedState=Sm(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return df(t),e===null&&Fe&&(a=t.stateNode=ob(t.type,t.pendingProps,Yl.current),on=t,sa=!0,l=xt,ai(t.type)?(Pf=l,xt=fa(a.firstChild)):xt=l),an(e,t,t.pendingProps.children,n),Qr(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&Fe&&((l=a=xt)&&(a=o2(a,t.type,t.pendingProps,sa),a!==null?(t.stateNode=a,on=t,xt=fa(a.firstChild),sa=!1,l=!0):l=!1),l||Il(t)),df(t),l=t.type,i=t.pendingProps,o=e!==null?e.memoizedProps:null,a=i.children,Kf(l,i)?a=null:o!==null&&Kf(l,o)&&(t.flags|=32),t.memoizedState!==null&&(l=Md(e,t,Ey,null,null,n),qu._currentValue=l),Qr(e,t),an(e,t,a,n),t.child;case 6:return e===null&&Fe&&((e=n=xt)&&(n=u2(n,t.pendingProps,sa),n!==null?(t.stateNode=n,on=t,xt=null,e=!0):e=!1),e||Il(t)),null;case 13:return mg(e,t,n);case 4:return Ir(t,t.stateNode.containerInfo),a=t.pendingProps,e===null?t.child=wi(t,null,a,n):an(e,t,a,n),t.child;case 11:return Q0(e,t,t.type,t.pendingProps,n);case 7:return an(e,t,t.pendingProps,n),t.child;case 8:return an(e,t,t.pendingProps.children,n),t.child;case 12:return an(e,t,t.pendingProps.children,n),t.child;case 10:return a=t.pendingProps,Ol(t,t.type,a.value),an(e,t,a.children,n),t.child;case 9:return l=t.type._context,a=t.pendingProps.children,Si(t),l=un(l),a=a(l),t.flags|=1,an(e,t,a,n),t.child;case 14:return W0(e,t,t.type,t.pendingProps,n);case 15:return dg(e,t,t.type,t.pendingProps,n);case 19:return pg(e,t,n);case 31:return Dy(e,t,n);case 22:return hg(e,t,n,t.pendingProps);case 24:return Si(t),a=un(Ft),e===null?(l=yd(),l===null&&(l=ft,i=vd(),l.pooledCache=i,i.refCount++,i!==null&&(l.pooledCacheLanes|=n),l=i),t.memoizedState={parent:a,cache:l},Sd(t),Ol(t,Ft,l)):((e.lanes&n)!==0&&(Cf(e,t),Eu(t,null,null,n),wu()),l=e.memoizedState,i=t.memoizedState,l.parent!==a?(l={parent:a,cache:a},t.memoizedState=l,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=l),Ol(t,Ft,a)):(a=i.cache,Ol(t,Ft,a),a!==l.cache&&Rf(t,[Ft],n,!0))),an(e,t,t.pendingProps.children,n),t.child;case 29:throw t.pendingProps}throw Error(_(156,t.tag))}function tl(e){e.flags|=4}function Kc(e,t,n,a,l){if((t=(e.mode&32)!==0)&&(t=!1),t){if(e.flags|=16777216,(l&335544128)===l)if(e.stateNode.complete)e.flags|=8192;else if(Xg())e.flags|=8192;else throw vi=us,xd}else e.flags&=-16777217}function em(e,t){if(t.type!=="stylesheet"||(t.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!sb(t))if(Xg())e.flags|=8192;else throw vi=us,xd}function Lr(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?qm():536870912,e.lanes|=t,To|=t)}function ru(e,t){if(!Fe)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:a.sibling=null}}function yt(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,a=0;if(t)for(var l=e.child;l!==null;)n|=l.lanes|l.childLanes,a|=l.subtreeFlags&65011712,a|=l.flags&65011712,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)n|=l.lanes|l.childLanes,a|=l.subtreeFlags,a|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=a,e.childLanes=n,t}function By(e,t,n){var a=t.pendingProps;switch(bd(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return yt(t),null;case 1:return yt(t),null;case 3:return n=t.stateNode,a=null,e!==null&&(a=e.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),fl(Ft),yo(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(Zi(t)?tl(t):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,Hc())),yt(t),null;case 26:var l=t.type,i=t.memoizedState;return e===null?(tl(t),i!==null?(yt(t),em(t,i)):(yt(t),Kc(t,l,null,a,n))):i?i!==e.memoizedState?(tl(t),yt(t),em(t,i)):(yt(t),t.flags&=-16777217):(e=e.memoizedProps,e!==a&&tl(t),yt(t),Kc(t,l,e,a,n)),null;case 27:if(es(t),n=Yl.current,l=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&tl(t);else{if(!a){if(t.stateNode===null)throw Error(_(166));return yt(t),null}e=Oa.current,Zi(t)?z0(t,e):(e=ob(l,a,n),t.stateNode=e,tl(t))}return yt(t),null;case 5:if(es(t),l=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&tl(t);else{if(!a){if(t.stateNode===null)throw Error(_(166));return yt(t),null}if(i=Oa.current,Zi(t))z0(t,i);else{var o=Ss(Yl.current);switch(i){case 1:i=o.createElementNS("http://www.w3.org/2000/svg",l);break;case 2:i=o.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;default:switch(l){case"svg":i=o.createElementNS("http://www.w3.org/2000/svg",l);break;case"math":i=o.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;case"script":i=o.createElement("div"),i.innerHTML="<script><\/script>",i=i.removeChild(i.firstChild);break;case"select":i=typeof a.is=="string"?o.createElement("select",{is:a.is}):o.createElement("select"),a.multiple?i.multiple=!0:a.size&&(i.size=a.size);break;default:i=typeof a.is=="string"?o.createElement(l,{is:a.is}):o.createElement(l)}}i[ln]=t,i[kn]=a;e:for(o=t.child;o!==null;){if(o.tag===5||o.tag===6)i.appendChild(o.stateNode);else if(o.tag!==4&&o.tag!==27&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break e;for(;o.sibling===null;){if(o.return===null||o.return===t)break e;o=o.return}o.sibling.return=o.return,o=o.sibling}t.stateNode=i;e:switch(rn(i,l,a),l){case"button":case"input":case"select":case"textarea":a=!!a.autoFocus;break e;case"img":a=!0;break e;default:a=!1}a&&tl(t)}}return yt(t),Kc(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==a&&tl(t);else{if(typeof a!="string"&&t.stateNode===null)throw Error(_(166));if(e=Yl.current,Zi(t)){if(e=t.stateNode,n=t.memoizedProps,a=null,l=on,l!==null)switch(l.tag){case 27:case 5:a=l.memoizedProps}e[ln]=t,e=!!(e.nodeValue===n||a!==null&&a.suppressHydrationWarning===!0||nb(e.nodeValue,n)),e||Il(t,!0)}else e=Ss(e).createTextNode(a),e[ln]=t,t.stateNode=e}return yt(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(a=Zi(t),n!==null){if(e===null){if(!a)throw Error(_(318));if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(_(557));e[ln]=t}else xi(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;yt(t),e=!1}else n=Hc(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(Vn(t),t):(Vn(t),null);if((t.flags&128)!==0)throw Error(_(558))}return yt(t),null;case 13:if(a=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(l=Zi(t),a!==null&&a.dehydrated!==null){if(e===null){if(!l)throw Error(_(318));if(l=t.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(_(317));l[ln]=t}else xi(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;yt(t),l=!1}else l=Hc(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=l),l=!0;if(!l)return t.flags&256?(Vn(t),t):(Vn(t),null)}return Vn(t),(t.flags&128)!==0?(t.lanes=n,t):(n=a!==null,e=e!==null&&e.memoizedState!==null,n&&(a=t.child,l=null,a.alternate!==null&&a.alternate.memoizedState!==null&&a.alternate.memoizedState.cachePool!==null&&(l=a.alternate.memoizedState.cachePool.pool),i=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(i=a.memoizedState.cachePool.pool),i!==l&&(a.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),Lr(t,t.updateQueue),yt(t),null);case 4:return yo(),e===null&&Vd(t.stateNode.containerInfo),yt(t),null;case 10:return fl(t.type),yt(t),null;case 19:if(It(Nt),a=t.memoizedState,a===null)return yt(t),null;if(l=(t.flags&128)!==0,i=a.rendering,i===null)if(l)ru(a,!1);else{if(Bt!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(i=ss(e),i!==null){for(t.flags|=128,ru(a,!1),e=i.updateQueue,t.updateQueue=e,Lr(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)bp(n,e),n=n.sibling;return mt(Nt,Nt.current&1|2),Fe&&il(t,a.treeForkCount),t.child}e=e.sibling}a.tail!==null&&Wn()>ps&&(t.flags|=128,l=!0,ru(a,!1),t.lanes=4194304)}else{if(!l)if(e=ss(i),e!==null){if(t.flags|=128,l=!0,e=e.updateQueue,t.updateQueue=e,Lr(t,e),ru(a,!0),a.tail===null&&a.tailMode==="hidden"&&!i.alternate&&!Fe)return yt(t),null}else 2*Wn()-a.renderingStartTime>ps&&n!==536870912&&(t.flags|=128,l=!0,ru(a,!1),t.lanes=4194304);a.isBackwards?(i.sibling=t.child,t.child=i):(e=a.last,e!==null?e.sibling=i:t.child=i,a.last=i)}return a.tail!==null?(e=a.tail,a.rendering=e,a.tail=e.sibling,a.renderingStartTime=Wn(),e.sibling=null,n=Nt.current,mt(Nt,l?n&1|2:n&1),Fe&&il(t,a.treeForkCount),e):(yt(t),null);case 22:case 23:return Vn(t),wd(),a=t.memoizedState!==null,e!==null?e.memoizedState!==null!==a&&(t.flags|=8192):a&&(t.flags|=8192),a?(n&536870912)!==0&&(t.flags&128)===0&&(yt(t),t.subtreeFlags&6&&(t.flags|=8192)):yt(t),n=t.updateQueue,n!==null&&Lr(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),a=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),a!==n&&(t.flags|=2048),e!==null&&It(bi),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),fl(Ft),yt(t),null;case 25:return null;case 30:return null}throw Error(_(156,t.tag))}function Oy(e,t){switch(bd(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return fl(Ft),yo(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return es(t),null;case 31:if(t.memoizedState!==null){if(Vn(t),t.alternate===null)throw Error(_(340));xi()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(Vn(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(_(340));xi()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return It(Nt),null;case 4:return yo(),null;case 10:return fl(t.type),null;case 22:case 23:return Vn(t),wd(),e!==null&&It(bi),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return fl(Ft),null;case 25:return null;default:return null}}function bg(e,t){switch(bd(t),t.tag){case 3:fl(Ft),yo();break;case 26:case 27:case 5:es(t);break;case 4:yo();break;case 31:t.memoizedState!==null&&Vn(t);break;case 13:Vn(t);break;case 19:It(Nt);break;case 10:fl(t.type);break;case 22:case 23:Vn(t),wd(),e!==null&&It(bi);break;case 24:fl(Ft)}}function Pu(e,t){try{var n=t.updateQueue,a=n!==null?n.lastEffect:null;if(a!==null){var l=a.next;n=l;do{if((n.tag&e)===e){a=void 0;var i=n.create,o=n.inst;a=i(),o.destroy=a}n=n.next}while(n!==l)}}catch(u){lt(t,t.return,u)}}function ei(e,t,n){try{var a=t.updateQueue,l=a!==null?a.lastEffect:null;if(l!==null){var i=l.next;a=i;do{if((a.tag&e)===e){var o=a.inst,u=o.destroy;if(u!==void 0){o.destroy=void 0,l=t;var r=n,s=u;try{s()}catch(d){lt(l,r,d)}}}a=a.next}while(a!==i)}}catch(d){lt(t,t.return,d)}}function vg(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{Ap(t,n)}catch(a){lt(e,e.return,a)}}}function yg(e,t,n){n.props=Mi(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(a){lt(e,t,a)}}function Tu(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var a=e.stateNode;break;case 30:a=e.stateNode;break;default:a=e.stateNode}typeof n=="function"?e.refCleanup=n(a):n.current=a}}catch(l){lt(e,t,l)}}function Ba(e,t){var n=e.ref,a=e.refCleanup;if(n!==null)if(typeof a=="function")try{a()}catch(l){lt(e,t,l)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n=="function")try{n(null)}catch(l){lt(e,t,l)}else n.current=null}function xg(e){var t=e.type,n=e.memoizedProps,a=e.stateNode;try{e:switch(t){case"button":case"input":case"select":case"textarea":n.autoFocus&&a.focus();break e;case"img":n.src?a.src=n.src:n.srcSet&&(a.srcset=n.srcSet)}}catch(l){lt(e,e.return,l)}}function Zc(e,t,n){try{var a=e.stateNode;e2(a,e.type,n,t),a[kn]=t}catch(l){lt(e,e.return,l)}}function Sg(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&ai(e.type)||e.tag===4}function $c(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Sg(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&ai(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Hf(e,t,n){var a=e.tag;if(a===5||a===6)e=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n).insertBefore(e,t):(t=n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n,t.appendChild(e),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=rl));else if(a!==4&&(a===27&&ai(e.type)&&(n=e.stateNode,t=null),e=e.child,e!==null))for(Hf(e,t,n),e=e.sibling;e!==null;)Hf(e,t,n),e=e.sibling}function ms(e,t,n){var a=e.tag;if(a===5||a===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(a!==4&&(a===27&&ai(e.type)&&(n=e.stateNode),e=e.child,e!==null))for(ms(e,t,n),e=e.sibling;e!==null;)ms(e,t,n),e=e.sibling}function wg(e){var t=e.stateNode,n=e.memoizedProps;try{for(var a=e.type,l=t.attributes;l.length;)t.removeAttributeNode(l[0]);rn(t,a,n),t[ln]=e,t[kn]=n}catch(i){lt(e,e.return,i)}}var ol=!1,qt=!1,Jc=!1,tm=typeof WeakSet=="function"?WeakSet:Set,Jt=null;function Uy(e,t){if(e=e.containerInfo,Qf=Ts,e=sp(e),dd(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var a=n.getSelection&&n.getSelection();if(a&&a.rangeCount!==0){n=a.anchorNode;var l=a.anchorOffset,i=a.focusNode;a=a.focusOffset;try{n.nodeType,i.nodeType}catch{n=null;break e}var o=0,u=-1,r=-1,s=0,d=0,h=e,m=null;t:for(;;){for(var v;h!==n||l!==0&&h.nodeType!==3||(u=o+l),h!==i||a!==0&&h.nodeType!==3||(r=o+a),h.nodeType===3&&(o+=h.nodeValue.length),(v=h.firstChild)!==null;)m=h,h=v;for(;;){if(h===e)break t;if(m===n&&++s===l&&(u=o),m===i&&++d===a&&(r=o),(v=h.nextSibling)!==null)break;h=m,m=h.parentNode}h=v}n=u===-1||r===-1?null:{start:u,end:r}}else n=null}n=n||{start:0,end:0}}else n=null;for(Wf={focusedElem:e,selectionRange:n},Ts=!1,Jt=t;Jt!==null;)if(t=Jt,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,Jt=e;else for(;Jt!==null;){switch(t=Jt,i=t.alternate,e=t.flags,t.tag){case 0:if((e&4)!==0&&(e=t.updateQueue,e=e!==null?e.events:null,e!==null))for(n=0;n<e.length;n++)l=e[n],l.ref.impl=l.nextImpl;break;case 11:case 15:break;case 1:if((e&1024)!==0&&i!==null){e=void 0,n=t,l=i.memoizedProps,i=i.memoizedState,a=n.stateNode;try{var E=Mi(n.type,l);e=a.getSnapshotBeforeUpdate(E,i),a.__reactInternalSnapshotBeforeUpdate=e}catch(T){lt(n,n.return,T)}}break;case 3:if((e&1024)!==0){if(e=t.stateNode.containerInfo,n=e.nodeType,n===9)Zf(e);else if(n===1)switch(e.nodeName){case"HEAD":case"HTML":case"BODY":Zf(e);break;default:e.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((e&1024)!==0)throw Error(_(163))}if(e=t.sibling,e!==null){e.return=t.return,Jt=e;break}Jt=t.return}}function Eg(e,t,n){var a=n.flags;switch(n.tag){case 0:case 11:case 15:al(e,n),a&4&&Pu(5,n);break;case 1:if(al(e,n),a&4)if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(o){lt(n,n.return,o)}else{var l=Mi(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(l,t,e.__reactInternalSnapshotBeforeUpdate)}catch(o){lt(n,n.return,o)}}a&64&&vg(n),a&512&&Tu(n,n.return);break;case 3:if(al(e,n),a&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}try{Ap(e,t)}catch(o){lt(n,n.return,o)}}break;case 27:t===null&&a&4&&wg(n);case 26:case 5:al(e,n),t===null&&a&4&&xg(n),a&512&&Tu(n,n.return);break;case 12:al(e,n);break;case 31:al(e,n),a&4&&Rg(e,n);break;case 13:al(e,n),a&4&&Ag(e,n),a&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=Vy.bind(null,n),r2(e,n))));break;case 22:if(a=n.memoizedState!==null||ol,!a){t=t!==null&&t.memoizedState!==null||qt,l=ol;var i=qt;ol=a,(qt=t)&&!i?ll(e,n,(n.subtreeFlags&8772)!==0):al(e,n),ol=l,qt=i}break;case 30:break;default:al(e,n)}}function Mg(e){var t=e.alternate;t!==null&&(e.alternate=null,Mg(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&od(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var Tt=null,Un=!1;function nl(e,t,n){for(n=n.child;n!==null;)Tg(e,t,n),n=n.sibling}function Tg(e,t,n){if(Kn&&typeof Kn.onCommitFiberUnmount=="function")try{Kn.onCommitFiberUnmount(ju,n)}catch{}switch(n.tag){case 26:qt||Ba(n,t),nl(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:qt||Ba(n,t);var a=Tt,l=Un;ai(n.type)&&(Tt=n.stateNode,Un=!1),nl(e,t,n),zu(n.stateNode),Tt=a,Un=l;break;case 5:qt||Ba(n,t);case 6:if(a=Tt,l=Un,Tt=null,nl(e,t,n),Tt=a,Un=l,Tt!==null)if(Un)try{(Tt.nodeType===9?Tt.body:Tt.nodeName==="HTML"?Tt.ownerDocument.body:Tt).removeChild(n.stateNode)}catch(i){lt(n,t,i)}else try{Tt.removeChild(n.stateNode)}catch(i){lt(n,t,i)}break;case 18:Tt!==null&&(Un?(e=Tt,gm(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,n.stateNode),zo(e)):gm(Tt,n.stateNode));break;case 4:a=Tt,l=Un,Tt=n.stateNode.containerInfo,Un=!0,nl(e,t,n),Tt=a,Un=l;break;case 0:case 11:case 14:case 15:ei(2,n,t),qt||ei(4,n,t),nl(e,t,n);break;case 1:qt||(Ba(n,t),a=n.stateNode,typeof a.componentWillUnmount=="function"&&yg(n,t,a)),nl(e,t,n);break;case 21:nl(e,t,n);break;case 22:qt=(a=qt)||n.memoizedState!==null,nl(e,t,n),qt=a;break;default:nl(e,t,n)}}function Rg(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{zo(e)}catch(n){lt(t,t.return,n)}}}function Ag(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{zo(e)}catch(n){lt(t,t.return,n)}}function Ny(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new tm),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new tm),t;default:throw Error(_(435,e.tag))}}function Dr(e,t){var n=Ny(e);t.forEach(function(a){if(!n.has(a)){n.add(a);var l=jy.bind(null,e,a);a.then(l,l)}})}function Bn(e,t){var n=t.deletions;if(n!==null)for(var a=0;a<n.length;a++){var l=n[a],i=e,o=t,u=o;e:for(;u!==null;){switch(u.tag){case 27:if(ai(u.type)){Tt=u.stateNode,Un=!1;break e}break;case 5:Tt=u.stateNode,Un=!1;break e;case 3:case 4:Tt=u.stateNode.containerInfo,Un=!0;break e}u=u.return}if(Tt===null)throw Error(_(160));Tg(i,o,l),Tt=null,Un=!1,i=l.alternate,i!==null&&(i.return=null),l.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)Cg(t,e),t=t.sibling}var Ma=null;function Cg(e,t){var n=e.alternate,a=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:Bn(t,e),On(e),a&4&&(ei(3,e,e.return),Pu(3,e),ei(5,e,e.return));break;case 1:Bn(t,e),On(e),a&512&&(qt||n===null||Ba(n,n.return)),a&64&&ol&&(e=e.updateQueue,e!==null&&(a=e.callbacks,a!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?a:n.concat(a))));break;case 26:var l=Ma;if(Bn(t,e),On(e),a&512&&(qt||n===null||Ba(n,n.return)),a&4){var i=n!==null?n.memoizedState:null;if(a=e.memoizedState,n===null)if(a===null)if(e.stateNode===null){e:{a=e.type,n=e.memoizedProps,l=l.ownerDocument||l;t:switch(a){case"title":i=l.getElementsByTagName("title")[0],(!i||i[Ku]||i[ln]||i.namespaceURI==="http://www.w3.org/2000/svg"||i.hasAttribute("itemprop"))&&(i=l.createElement(a),l.head.insertBefore(i,l.querySelector("head > title"))),rn(i,a,n),i[ln]=e,Pt(i),a=i;break e;case"link":var o=Em("link","href",l).get(a+(n.href||""));if(o){for(var u=0;u<o.length;u++)if(i=o[u],i.getAttribute("href")===(n.href==null||n.href===""?null:n.href)&&i.getAttribute("rel")===(n.rel==null?null:n.rel)&&i.getAttribute("title")===(n.title==null?null:n.title)&&i.getAttribute("crossorigin")===(n.crossOrigin==null?null:n.crossOrigin)){o.splice(u,1);break t}}i=l.createElement(a),rn(i,a,n),l.head.appendChild(i);break;case"meta":if(o=Em("meta","content",l).get(a+(n.content||""))){for(u=0;u<o.length;u++)if(i=o[u],i.getAttribute("content")===(n.content==null?null:""+n.content)&&i.getAttribute("name")===(n.name==null?null:n.name)&&i.getAttribute("property")===(n.property==null?null:n.property)&&i.getAttribute("http-equiv")===(n.httpEquiv==null?null:n.httpEquiv)&&i.getAttribute("charset")===(n.charSet==null?null:n.charSet)){o.splice(u,1);break t}}i=l.createElement(a),rn(i,a,n),l.head.appendChild(i);break;default:throw Error(_(468,a))}i[ln]=e,Pt(i),a=i}e.stateNode=a}else Mm(l,e.type,e.stateNode);else e.stateNode=wm(l,a,e.memoizedProps);else i!==a?(i===null?n.stateNode!==null&&(n=n.stateNode,n.parentNode.removeChild(n)):i.count--,a===null?Mm(l,e.type,e.stateNode):wm(l,a,e.memoizedProps)):a===null&&e.stateNode!==null&&Zc(e,e.memoizedProps,n.memoizedProps)}break;case 27:Bn(t,e),On(e),a&512&&(qt||n===null||Ba(n,n.return)),n!==null&&a&4&&Zc(e,e.memoizedProps,n.memoizedProps);break;case 5:if(Bn(t,e),On(e),a&512&&(qt||n===null||Ba(n,n.return)),e.flags&32){l=e.stateNode;try{So(l,"")}catch(E){lt(e,e.return,E)}}a&4&&e.stateNode!=null&&(l=e.memoizedProps,Zc(e,l,n!==null?n.memoizedProps:l)),a&1024&&(Jc=!0);break;case 6:if(Bn(t,e),On(e),a&4){if(e.stateNode===null)throw Error(_(162));a=e.memoizedProps,n=e.stateNode;try{n.nodeValue=a}catch(E){lt(e,e.return,E)}}break;case 3:if(Zr=null,l=Ma,Ma=ws(t.containerInfo),Bn(t,e),Ma=l,On(e),a&4&&n!==null&&n.memoizedState.isDehydrated)try{zo(t.containerInfo)}catch(E){lt(e,e.return,E)}Jc&&(Jc=!1,zg(e));break;case 4:a=Ma,Ma=ws(e.stateNode.containerInfo),Bn(t,e),On(e),Ma=a;break;case 12:Bn(t,e),On(e);break;case 31:Bn(t,e),On(e),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,Dr(e,a)));break;case 13:Bn(t,e),On(e),e.child.flags&8192&&e.memoizedState!==null!=(n!==null&&n.memoizedState!==null)&&(ks=Wn()),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,Dr(e,a)));break;case 22:l=e.memoizedState!==null;var r=n!==null&&n.memoizedState!==null,s=ol,d=qt;if(ol=s||l,qt=d||r,Bn(t,e),qt=d,ol=s,On(e),a&8192)e:for(t=e.stateNode,t._visibility=l?t._visibility&-2:t._visibility|1,l&&(n===null||r||ol||qt||mi(e)),n=null,t=e;;){if(t.tag===5||t.tag===26){if(n===null){r=n=t;try{if(i=r.stateNode,l)o=i.style,typeof o.setProperty=="function"?o.setProperty("display","none","important"):o.display="none";else{u=r.stateNode;var h=r.memoizedProps.style,m=h!=null&&h.hasOwnProperty("display")?h.display:null;u.style.display=m==null||typeof m=="boolean"?"":(""+m).trim()}}catch(E){lt(r,r.return,E)}}}else if(t.tag===6){if(n===null){r=t;try{r.stateNode.nodeValue=l?"":r.memoizedProps}catch(E){lt(r,r.return,E)}}}else if(t.tag===18){if(n===null){r=t;try{var v=r.stateNode;l?bm(v,!0):bm(r.stateNode,!1)}catch(E){lt(r,r.return,E)}}}else if((t.tag!==22&&t.tag!==23||t.memoizedState===null||t===e)&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break e;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;n===t&&(n=null),t=t.return}n===t&&(n=null),t.sibling.return=t.return,t=t.sibling}a&4&&(a=e.updateQueue,a!==null&&(n=a.retryQueue,n!==null&&(a.retryQueue=null,Dr(e,n))));break;case 19:Bn(t,e),On(e),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,Dr(e,a)));break;case 30:break;case 21:break;default:Bn(t,e),On(e)}}function On(e){var t=e.flags;if(t&2){try{for(var n,a=e.return;a!==null;){if(Sg(a)){n=a;break}a=a.return}if(n==null)throw Error(_(160));switch(n.tag){case 27:var l=n.stateNode,i=$c(e);ms(e,i,l);break;case 5:var o=n.stateNode;n.flags&32&&(So(o,""),n.flags&=-33);var u=$c(e);ms(e,u,o);break;case 3:case 4:var r=n.stateNode.containerInfo,s=$c(e);Hf(e,s,r);break;default:throw Error(_(161))}}catch(d){lt(e,e.return,d)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function zg(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;zg(t),t.tag===5&&t.flags&1024&&t.stateNode.reset(),e=e.sibling}}function al(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)Eg(e,t.alternate,t),t=t.sibling}function mi(e){for(e=e.child;e!==null;){var t=e;switch(t.tag){case 0:case 11:case 14:case 15:ei(4,t,t.return),mi(t);break;case 1:Ba(t,t.return);var n=t.stateNode;typeof n.componentWillUnmount=="function"&&yg(t,t.return,n),mi(t);break;case 27:zu(t.stateNode);case 26:case 5:Ba(t,t.return),mi(t);break;case 22:t.memoizedState===null&&mi(t);break;case 30:mi(t);break;default:mi(t)}e=e.sibling}}function ll(e,t,n){for(n=n&&(t.subtreeFlags&8772)!==0,t=t.child;t!==null;){var a=t.alternate,l=e,i=t,o=i.flags;switch(i.tag){case 0:case 11:case 15:ll(l,i,n),Pu(4,i);break;case 1:if(ll(l,i,n),a=i,l=a.stateNode,typeof l.componentDidMount=="function")try{l.componentDidMount()}catch(s){lt(a,a.return,s)}if(a=i,l=a.updateQueue,l!==null){var u=a.stateNode;try{var r=l.shared.hiddenCallbacks;if(r!==null)for(l.shared.hiddenCallbacks=null,l=0;l<r.length;l++)Rp(r[l],u)}catch(s){lt(a,a.return,s)}}n&&o&64&&vg(i),Tu(i,i.return);break;case 27:wg(i);case 26:case 5:ll(l,i,n),n&&a===null&&o&4&&xg(i),Tu(i,i.return);break;case 12:ll(l,i,n);break;case 31:ll(l,i,n),n&&o&4&&Rg(l,i);break;case 13:ll(l,i,n),n&&o&4&&Ag(l,i);break;case 22:i.memoizedState===null&&ll(l,i,n),Tu(i,i.return);break;case 30:break;default:ll(l,i,n)}t=t.sibling}}function kd(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&$u(n))}function Hd(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&$u(e))}function Ea(e,t,n,a){if(t.subtreeFlags&10256)for(t=t.child;t!==null;)Lg(e,t,n,a),t=t.sibling}function Lg(e,t,n,a){var l=t.flags;switch(t.tag){case 0:case 11:case 15:Ea(e,t,n,a),l&2048&&Pu(9,t);break;case 1:Ea(e,t,n,a);break;case 3:Ea(e,t,n,a),l&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&$u(e)));break;case 12:if(l&2048){Ea(e,t,n,a),e=t.stateNode;try{var i=t.memoizedProps,o=i.id,u=i.onPostCommit;typeof u=="function"&&u(o,t.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(r){lt(t,t.return,r)}}else Ea(e,t,n,a);break;case 31:Ea(e,t,n,a);break;case 13:Ea(e,t,n,a);break;case 23:break;case 22:i=t.stateNode,o=t.alternate,t.memoizedState!==null?i._visibility&2?Ea(e,t,n,a):Ru(e,t):i._visibility&2?Ea(e,t,n,a):(i._visibility|=2,Ji(e,t,n,a,(t.subtreeFlags&10256)!==0||!1)),l&2048&&kd(o,t);break;case 24:Ea(e,t,n,a),l&2048&&Hd(t.alternate,t);break;default:Ea(e,t,n,a)}}function Ji(e,t,n,a,l){for(l=l&&((t.subtreeFlags&10256)!==0||!1),t=t.child;t!==null;){var i=e,o=t,u=n,r=a,s=o.flags;switch(o.tag){case 0:case 11:case 15:Ji(i,o,u,r,l),Pu(8,o);break;case 23:break;case 22:var d=o.stateNode;o.memoizedState!==null?d._visibility&2?Ji(i,o,u,r,l):Ru(i,o):(d._visibility|=2,Ji(i,o,u,r,l)),l&&s&2048&&kd(o.alternate,o);break;case 24:Ji(i,o,u,r,l),l&&s&2048&&Hd(o.alternate,o);break;default:Ji(i,o,u,r,l)}t=t.sibling}}function Ru(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,a=t,l=a.flags;switch(a.tag){case 22:Ru(n,a),l&2048&&kd(a.alternate,a);break;case 24:Ru(n,a),l&2048&&Hd(a.alternate,a);break;default:Ru(n,a)}t=t.sibling}}var gu=8192;function $i(e,t,n){if(e.subtreeFlags&gu)for(e=e.child;e!==null;)Dg(e,t,n),e=e.sibling}function Dg(e,t,n){switch(e.tag){case 26:$i(e,t,n),e.flags&gu&&e.memoizedState!==null&&x2(n,Ma,e.memoizedState,e.memoizedProps);break;case 5:$i(e,t,n);break;case 3:case 4:var a=Ma;Ma=ws(e.stateNode.containerInfo),$i(e,t,n),Ma=a;break;case 22:e.memoizedState===null&&(a=e.alternate,a!==null&&a.memoizedState!==null?(a=gu,gu=16777216,$i(e,t,n),gu=a):$i(e,t,n));break;default:$i(e,t,n)}}function _g(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function su(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Jt=a,Og(a,e)}_g(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Bg(e),e=e.sibling}function Bg(e){switch(e.tag){case 0:case 11:case 15:su(e),e.flags&2048&&ei(9,e,e.return);break;case 3:su(e);break;case 12:su(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Wr(e)):su(e);break;default:su(e)}}function Wr(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Jt=a,Og(a,e)}_g(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:ei(8,t,t.return),Wr(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,Wr(t));break;default:Wr(t)}e=e.sibling}}function Og(e,t){for(;Jt!==null;){var n=Jt;switch(n.tag){case 0:case 11:case 15:ei(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var a=n.memoizedState.cachePool.pool;a!=null&&a.refCount++}break;case 24:$u(n.memoizedState.cache)}if(a=n.child,a!==null)a.return=n,Jt=a;else e:for(n=e;Jt!==null;){a=Jt;var l=a.sibling,i=a.return;if(Mg(a),a===n){Jt=null;break e}if(l!==null){l.return=i,Jt=l;break e}Jt=i}}}var Gy={getCacheForType:function(e){var t=un(Ft),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return un(Ft).controller.signal}},ky=typeof WeakMap=="function"?WeakMap:Map,Ie=0,ft=null,Ue=null,He=0,at=0,Yn=null,Xl=!1,Oo=!1,Xd=!1,bl=0,Bt=0,ti=0,yi=0,qd=0,Qn=0,To=0,Au=null,Nn=null,Xf=!1,ks=0,Ug=0,ps=1/0,gs=null,Wl=null,jt=0,Kl=null,Ro=null,dl=0,qf=0,Ff=null,Ng=null,Cu=0,Yf=null;function $n(){return(Ie&2)!==0&&He!==0?He&-He:xe.T!==null?Yd():jm()}function Gg(){if(Qn===0)if((He&536870912)===0||Fe){var e=Sr;Sr<<=1,(Sr&3932160)===0&&(Sr=262144),Qn=e}else Qn=536870912;return e=Pn.current,e!==null&&(e.flags|=32),Qn}function Gn(e,t,n){(e===ft&&(at===2||at===9)||e.cancelPendingCommit!==null)&&(Ao(e,0),ql(e,He,Qn,!1)),Wu(e,n),((Ie&2)===0||e!==ft)&&(e===ft&&((Ie&2)===0&&(yi|=n),Bt===4&&ql(e,He,Qn,!1)),Na(e))}function kg(e,t,n){if((Ie&6)!==0)throw Error(_(327));var a=!n&&(t&127)===0&&(t&e.expiredLanes)===0||Qu(e,t),l=a?qy(e,t):Pc(e,t,!0),i=a;do{if(l===0){Oo&&!a&&ql(e,t,0,!1);break}else{if(n=e.current.alternate,i&&!Hy(n)){l=Pc(e,t,!1),i=!1;continue}if(l===2){if(i=t,e.errorRecoveryDisabledLanes&i)var o=0;else o=e.pendingLanes&-536870913,o=o!==0?o:o&536870912?536870912:0;if(o!==0){t=o;e:{var u=e;l=Au;var r=u.current.memoizedState.isDehydrated;if(r&&(Ao(u,o).flags|=256),o=Pc(u,o,!1),o!==2){if(Xd&&!r){u.errorRecoveryDisabledLanes|=i,yi|=i,l=4;break e}i=Nn,Nn=l,i!==null&&(Nn===null?Nn=i:Nn.push.apply(Nn,i))}l=o}if(i=!1,l!==2)continue}}if(l===1){Ao(e,0),ql(e,t,0,!0);break}e:{switch(a=e,i=l,i){case 0:case 1:throw Error(_(345));case 4:if((t&4194048)!==t)break;case 6:ql(a,t,Qn,!Xl);break e;case 2:Nn=null;break;case 3:case 5:break;default:throw Error(_(329))}if((t&62914560)===t&&(l=ks+300-Wn(),10<l)){if(ql(a,t,Qn,!Xl),As(a,0,!0)!==0)break e;dl=t,a.timeoutHandle=lb(nm.bind(null,a,n,Nn,gs,Xf,t,Qn,yi,To,Xl,i,"Throttled",-0,0),l);break e}nm(a,n,Nn,gs,Xf,t,Qn,yi,To,Xl,i,null,-0,0)}}break}while(!0);Na(e)}function nm(e,t,n,a,l,i,o,u,r,s,d,h,m,v){if(e.timeoutHandle=-1,h=t.subtreeFlags,h&8192||(h&16785408)===16785408){h={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:rl},Dg(t,i,h);var E=(i&62914560)===i?ks-Wn():(i&4194048)===i?Ug-Wn():0;if(E=S2(h,E),E!==null){dl=i,e.cancelPendingCommit=E(lm.bind(null,e,t,i,n,a,l,o,u,r,d,h,null,m,v)),ql(e,i,o,!s);return}}lm(e,t,i,n,a,l,o,u,r)}function Hy(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var a=0;a<n.length;a++){var l=n[a],i=l.getSnapshot;l=l.value;try{if(!Jn(i(),l))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function ql(e,t,n,a){t&=~qd,t&=~yi,e.suspendedLanes|=t,e.pingedLanes&=~t,a&&(e.warmLanes|=t),a=e.expirationTimes;for(var l=t;0<l;){var i=31-Zn(l),o=1<<i;a[i]=-1,l&=~o}n!==0&&Fm(e,n,t)}function Hs(){return(Ie&6)===0?(Iu(0,!1),!1):!0}function Fd(){if(Ue!==null){if(at===0)var e=Ue.return;else e=Ue,sl=zi=null,Ad(e),go=null,Nu=0,e=Ue;for(;e!==null;)bg(e.alternate,e),e=e.return;Ue=null}}function Ao(e,t){var n=e.timeoutHandle;n!==-1&&(e.timeoutHandle=-1,a2(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),dl=0,Fd(),ft=e,Ue=n=cl(e.current,null),He=t,at=0,Yn=null,Xl=!1,Oo=Qu(e,t),Xd=!1,To=Qn=qd=yi=ti=Bt=0,Nn=Au=null,Xf=!1,(t&8)!==0&&(t|=t&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=t;0<a;){var l=31-Zn(a),i=1<<l;t|=e[l],a&=~i}return bl=t,Ds(),n}function Hg(e,t){Le=null,xe.H=ku,t===Bo||t===Bs?(t=O0(),at=3):t===xd?(t=O0(),at=4):at=t===Nd?8:t!==null&&typeof t=="object"&&typeof t.then=="function"?6:1,Yn=t,Ue===null&&(Bt=1,ds(e,ra(t,e.current)))}function Xg(){var e=Pn.current;return e===null?!0:(He&4194048)===He?ca===null:(He&62914560)===He||(He&536870912)!==0?e===ca:!1}function qg(){var e=xe.H;return xe.H=ku,e===null?ku:e}function Fg(){var e=xe.A;return xe.A=Gy,e}function bs(){Bt=4,Xl||(He&4194048)!==He&&Pn.current!==null||(Oo=!0),(ti&134217727)===0&&(yi&134217727)===0||ft===null||ql(ft,He,Qn,!1)}function Pc(e,t,n){var a=Ie;Ie|=2;var l=qg(),i=Fg();(ft!==e||He!==t)&&(gs=null,Ao(e,t)),t=!1;var o=Bt;e:do try{if(at!==0&&Ue!==null){var u=Ue,r=Yn;switch(at){case 8:Fd(),o=6;break e;case 3:case 2:case 9:case 6:Pn.current===null&&(t=!0);var s=at;if(at=0,Yn=null,co(e,u,r,s),n&&Oo){o=0;break e}break;default:s=at,at=0,Yn=null,co(e,u,r,s)}}Xy(),o=Bt;break}catch(d){Hg(e,d)}while(!0);return t&&e.shellSuspendCounter++,sl=zi=null,Ie=a,xe.H=l,xe.A=i,Ue===null&&(ft=null,He=0,Ds()),o}function Xy(){for(;Ue!==null;)Yg(Ue)}function qy(e,t){var n=Ie;Ie|=2;var a=qg(),l=Fg();ft!==e||He!==t?(gs=null,ps=Wn()+500,Ao(e,t)):Oo=Qu(e,t);e:do try{if(at!==0&&Ue!==null){t=Ue;var i=Yn;t:switch(at){case 1:at=0,Yn=null,co(e,t,i,1);break;case 2:case 9:if(B0(i)){at=0,Yn=null,am(t);break}t=function(){at!==2&&at!==9||ft!==e||(at=7),Na(e)},i.then(t,t);break e;case 3:at=7;break e;case 4:at=5;break e;case 7:B0(i)?(at=0,Yn=null,am(t)):(at=0,Yn=null,co(e,t,i,7));break;case 5:var o=null;switch(Ue.tag){case 26:o=Ue.memoizedState;case 5:case 27:var u=Ue;if(o?sb(o):u.stateNode.complete){at=0,Yn=null;var r=u.sibling;if(r!==null)Ue=r;else{var s=u.return;s!==null?(Ue=s,Xs(s)):Ue=null}break t}}at=0,Yn=null,co(e,t,i,5);break;case 6:at=0,Yn=null,co(e,t,i,6);break;case 8:Fd(),Bt=6;break e;default:throw Error(_(462))}}Fy();break}catch(d){Hg(e,d)}while(!0);return sl=zi=null,xe.H=a,xe.A=l,Ie=n,Ue!==null?0:(ft=null,He=0,Ds(),Bt)}function Fy(){for(;Ue!==null&&!fv();)Yg(Ue)}function Yg(e){var t=gg(e.alternate,e,bl);e.memoizedProps=e.pendingProps,t===null?Xs(e):Ue=t}function am(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=$0(n,t,t.pendingProps,t.type,void 0,He);break;case 11:t=$0(n,t,t.pendingProps,t.type.render,t.ref,He);break;case 5:Ad(t);default:bg(n,t),t=Ue=bp(t,bl),t=gg(n,t,bl)}e.memoizedProps=e.pendingProps,t===null?Xs(e):Ue=t}function co(e,t,n,a){sl=zi=null,Ad(t),go=null,Nu=0;var l=t.return;try{if(Ly(e,l,t,n,He)){Bt=1,ds(e,ra(n,e.current)),Ue=null;return}}catch(i){if(l!==null)throw Ue=l,i;Bt=1,ds(e,ra(n,e.current)),Ue=null;return}t.flags&32768?(Fe||a===1?e=!0:Oo||(He&536870912)!==0?e=!1:(Xl=e=!0,(a===2||a===9||a===3||a===6)&&(a=Pn.current,a!==null&&a.tag===13&&(a.flags|=16384))),Vg(t,e)):Xs(t)}function Xs(e){var t=e;do{if((t.flags&32768)!==0){Vg(t,Xl);return}e=t.return;var n=By(t.alternate,t,bl);if(n!==null){Ue=n;return}if(t=t.sibling,t!==null){Ue=t;return}Ue=t=e}while(t!==null);Bt===0&&(Bt=5)}function Vg(e,t){do{var n=Oy(e.alternate,e);if(n!==null){n.flags&=32767,Ue=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){Ue=e;return}Ue=e=n}while(e!==null);Bt=6,Ue=null}function lm(e,t,n,a,l,i,o,u,r){e.cancelPendingCommit=null;do qs();while(jt!==0);if((Ie&6)!==0)throw Error(_(327));if(t!==null){if(t===e.current)throw Error(_(177));if(i=t.lanes|t.childLanes,i|=hd,Sv(e,n,i,o,u,r),e===ft&&(Ue=ft=null,He=0),Ro=t,Kl=e,dl=n,qf=i,Ff=l,Ng=a,(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?(e.callbackNode=null,e.callbackPriority=0,Qy(ts,function(){return Zg(),null})):(e.callbackNode=null,e.callbackPriority=0),a=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||a){a=xe.T,xe.T=null,l=et.p,et.p=2,o=Ie,Ie|=4;try{Uy(e,t,n)}finally{Ie=o,et.p=l,xe.T=a}}jt=1,jg(),Qg(),Wg()}}function jg(){if(jt===1){jt=0;var e=Kl,t=Ro,n=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||n){n=xe.T,xe.T=null;var a=et.p;et.p=2;var l=Ie;Ie|=4;try{Cg(t,e);var i=Wf,o=sp(e.containerInfo),u=i.focusedElem,r=i.selectionRange;if(o!==u&&u&&u.ownerDocument&&rp(u.ownerDocument.documentElement,u)){if(r!==null&&dd(u)){var s=r.start,d=r.end;if(d===void 0&&(d=s),"selectionStart"in u)u.selectionStart=s,u.selectionEnd=Math.min(d,u.value.length);else{var h=u.ownerDocument||document,m=h&&h.defaultView||window;if(m.getSelection){var v=m.getSelection(),E=u.textContent.length,T=Math.min(r.start,E),B=r.end===void 0?T:Math.min(r.end,E);!v.extend&&T>B&&(o=B,B=T,T=o);var b=R0(u,T),f=R0(u,B);if(b&&f&&(v.rangeCount!==1||v.anchorNode!==b.node||v.anchorOffset!==b.offset||v.focusNode!==f.node||v.focusOffset!==f.offset)){var p=h.createRange();p.setStart(b.node,b.offset),v.removeAllRanges(),T>B?(v.addRange(p),v.extend(f.node,f.offset)):(p.setEnd(f.node,f.offset),v.addRange(p))}}}}for(h=[],v=u;v=v.parentNode;)v.nodeType===1&&h.push({element:v,left:v.scrollLeft,top:v.scrollTop});for(typeof u.focus=="function"&&u.focus(),u=0;u<h.length;u++){var x=h[u];x.element.scrollLeft=x.left,x.element.scrollTop=x.top}}Ts=!!Qf,Wf=Qf=null}finally{Ie=l,et.p=a,xe.T=n}}e.current=t,jt=2}}function Qg(){if(jt===2){jt=0;var e=Kl,t=Ro,n=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||n){n=xe.T,xe.T=null;var a=et.p;et.p=2;var l=Ie;Ie|=4;try{Eg(e,t.alternate,t)}finally{Ie=l,et.p=a,xe.T=n}}jt=3}}function Wg(){if(jt===4||jt===3){jt=0,dv();var e=Kl,t=Ro,n=dl,a=Ng;(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?jt=5:(jt=0,Ro=Kl=null,Kg(e,e.pendingLanes));var l=e.pendingLanes;if(l===0&&(Wl=null),id(n),t=t.stateNode,Kn&&typeof Kn.onCommitFiberRoot=="function")try{Kn.onCommitFiberRoot(ju,t,void 0,(t.current.flags&128)===128)}catch{}if(a!==null){t=xe.T,l=et.p,et.p=2,xe.T=null;try{for(var i=e.onRecoverableError,o=0;o<a.length;o++){var u=a[o];i(u.value,{componentStack:u.stack})}}finally{xe.T=t,et.p=l}}(dl&3)!==0&&qs(),Na(e),l=e.pendingLanes,(n&261930)!==0&&(l&42)!==0?e===Yf?Cu++:(Cu=0,Yf=e):Cu=0,Iu(0,!1)}}function Kg(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,$u(t)))}function qs(){return jg(),Qg(),Wg(),Zg()}function Zg(){if(jt!==5)return!1;var e=Kl,t=qf;qf=0;var n=id(dl),a=xe.T,l=et.p;try{et.p=32>n?32:n,xe.T=null,n=Ff,Ff=null;var i=Kl,o=dl;if(jt=0,Ro=Kl=null,dl=0,(Ie&6)!==0)throw Error(_(331));var u=Ie;if(Ie|=4,Bg(i.current),Lg(i,i.current,o,n),Ie=u,Iu(0,!1),Kn&&typeof Kn.onPostCommitFiberRoot=="function")try{Kn.onPostCommitFiberRoot(ju,i)}catch{}return!0}finally{et.p=l,xe.T=a,Kg(e,t)}}function im(e,t,n){t=ra(n,t),t=Nf(e.stateNode,t,2),e=Ql(e,t,2),e!==null&&(Wu(e,2),Na(e))}function lt(e,t,n){if(e.tag===3)im(e,e,n);else for(;t!==null;){if(t.tag===3){im(t,e,n);break}else if(t.tag===1){var a=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof a.componentDidCatch=="function"&&(Wl===null||!Wl.has(a))){e=ra(n,e),n=cg(2),a=Ql(t,n,2),a!==null&&(fg(n,a,t,e),Wu(a,2),Na(a));break}}t=t.return}}function Ic(e,t,n){var a=e.pingCache;if(a===null){a=e.pingCache=new ky;var l=new Set;a.set(t,l)}else l=a.get(t),l===void 0&&(l=new Set,a.set(t,l));l.has(n)||(Xd=!0,l.add(n),e=Yy.bind(null,e,t,n),t.then(e,e))}function Yy(e,t,n){var a=e.pingCache;a!==null&&a.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,ft===e&&(He&n)===n&&(Bt===4||Bt===3&&(He&62914560)===He&&300>Wn()-ks?(Ie&2)===0&&Ao(e,0):qd|=n,To===He&&(To=0)),Na(e)}function $g(e,t){t===0&&(t=qm()),e=Ci(e,t),e!==null&&(Wu(e,t),Na(e))}function Vy(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),$g(e,n)}function jy(e,t){var n=0;switch(e.tag){case 31:case 13:var a=e.stateNode,l=e.memoizedState;l!==null&&(n=l.retryLane);break;case 19:a=e.stateNode;break;case 22:a=e.stateNode._retryCache;break;default:throw Error(_(314))}a!==null&&a.delete(t),$g(e,n)}function Qy(e,t){return ad(e,t)}var vs=null,Pi=null,Vf=!1,ys=!1,ef=!1,Fl=0;function Na(e){e!==Pi&&e.next===null&&(Pi===null?vs=Pi=e:Pi=Pi.next=e),ys=!0,Vf||(Vf=!0,Ky())}function Iu(e,t){if(!ef&&ys){ef=!0;do for(var n=!1,a=vs;a!==null;){if(!t)if(e!==0){var l=a.pendingLanes;if(l===0)var i=0;else{var o=a.suspendedLanes,u=a.pingedLanes;i=(1<<31-Zn(42|e)+1)-1,i&=l&~(o&~u),i=i&201326741?i&201326741|1:i?i|2:0}i!==0&&(n=!0,om(a,i))}else i=He,i=As(a,a===ft?i:0,a.cancelPendingCommit!==null||a.timeoutHandle!==-1),(i&3)===0||Qu(a,i)||(n=!0,om(a,i));a=a.next}while(n);ef=!1}}function Wy(){Jg()}function Jg(){ys=Vf=!1;var e=0;Fl!==0&&n2()&&(e=Fl);for(var t=Wn(),n=null,a=vs;a!==null;){var l=a.next,i=Pg(a,t);i===0?(a.next=null,n===null?vs=l:n.next=l,l===null&&(Pi=n)):(n=a,(e!==0||(i&3)!==0)&&(ys=!0)),a=l}jt!==0&&jt!==5||Iu(e,!1),Fl!==0&&(Fl=0)}function Pg(e,t){for(var n=e.suspendedLanes,a=e.pingedLanes,l=e.expirationTimes,i=e.pendingLanes&-62914561;0<i;){var o=31-Zn(i),u=1<<o,r=l[o];r===-1?((u&n)===0||(u&a)!==0)&&(l[o]=xv(u,t)):r<=t&&(e.expiredLanes|=u),i&=~u}if(t=ft,n=He,n=As(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a=e.callbackNode,n===0||e===t&&(at===2||at===9)||e.cancelPendingCommit!==null)return a!==null&&a!==null&&zc(a),e.callbackNode=null,e.callbackPriority=0;if((n&3)===0||Qu(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(a!==null&&zc(a),id(n)){case 2:case 8:n=Hm;break;case 32:n=ts;break;case 268435456:n=Xm;break;default:n=ts}return a=Ig.bind(null,e),n=ad(n,a),e.callbackPriority=t,e.callbackNode=n,t}return a!==null&&a!==null&&zc(a),e.callbackPriority=2,e.callbackNode=null,2}function Ig(e,t){if(jt!==0&&jt!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(qs()&&e.callbackNode!==n)return null;var a=He;return a=As(e,e===ft?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a===0?null:(kg(e,a,t),Pg(e,Wn()),e.callbackNode!=null&&e.callbackNode===n?Ig.bind(null,e):null)}function om(e,t){if(qs())return null;kg(e,t,!0)}function Ky(){l2(function(){(Ie&6)!==0?ad(km,Wy):Jg()})}function Yd(){if(Fl===0){var e=wo;e===0&&(e=xr,xr<<=1,(xr&261888)===0&&(xr=256)),Fl=e}return Fl}function um(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:kr(""+e)}function rm(e,t){var n=t.ownerDocument.createElement("input");return n.name=t.name,n.value=t.value,e.id&&n.setAttribute("form",e.id),t.parentNode.insertBefore(n,t),e=new FormData(e),n.parentNode.removeChild(n),e}function Zy(e,t,n,a,l){if(t==="submit"&&n&&n.stateNode===l){var i=um((l[kn]||null).action),o=a.submitter;o&&(t=(t=o[kn]||null)?um(t.formAction):o.getAttribute("formAction"),t!==null&&(i=t,o=null));var u=new Cs("action","action",null,a,l);e.push({event:u,listeners:[{instance:null,listener:function(){if(a.defaultPrevented){if(Fl!==0){var r=o?rm(l,o):new FormData(l);Of(n,{pending:!0,data:r,method:l.method,action:i},null,r)}}else typeof i=="function"&&(u.preventDefault(),r=o?rm(l,o):new FormData(l),Of(n,{pending:!0,data:r,method:l.method,action:i},i,r))},currentTarget:l}]})}}for(_r=0;_r<wf.length;_r++)Br=wf[_r],sm=Br.toLowerCase(),cm=Br[0].toUpperCase()+Br.slice(1),Ta(sm,"on"+cm);var Br,sm,cm,_r;Ta(fp,"onAnimationEnd");Ta(dp,"onAnimationIteration");Ta(hp,"onAnimationStart");Ta("dblclick","onDoubleClick");Ta("focusin","onFocus");Ta("focusout","onBlur");Ta(hy,"onTransitionRun");Ta(my,"onTransitionStart");Ta(py,"onTransitionCancel");Ta(mp,"onTransitionEnd");xo("onMouseEnter",["mouseout","mouseover"]);xo("onMouseLeave",["mouseout","mouseover"]);xo("onPointerEnter",["pointerout","pointerover"]);xo("onPointerLeave",["pointerout","pointerover"]);Ti("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Ti("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Ti("onBeforeInput",["compositionend","keypress","textInput","paste"]);Ti("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Ti("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Ti("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var Hu="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),$y=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Hu));function eb(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var a=e[n],l=a.event;a=a.listeners;e:{var i=void 0;if(t)for(var o=a.length-1;0<=o;o--){var u=a[o],r=u.instance,s=u.currentTarget;if(u=u.listener,r!==i&&l.isPropagationStopped())break e;i=u,l.currentTarget=s;try{i(l)}catch(d){as(d)}l.currentTarget=null,i=r}else for(o=0;o<a.length;o++){if(u=a[o],r=u.instance,s=u.currentTarget,u=u.listener,r!==i&&l.isPropagationStopped())break e;i=u,l.currentTarget=s;try{i(l)}catch(d){as(d)}l.currentTarget=null,i=r}}}}function Oe(e,t){var n=t[mf];n===void 0&&(n=t[mf]=new Set);var a=e+"__bubble";n.has(a)||(tb(t,e,2,!1),n.add(a))}function tf(e,t,n){var a=0;t&&(a|=4),tb(n,e,a,t)}var Or="_reactListening"+Math.random().toString(36).slice(2);function Vd(e){if(!e[Or]){e[Or]=!0,Qm.forEach(function(n){n!=="selectionchange"&&($y.has(n)||tf(n,!1,e),tf(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Or]||(t[Or]=!0,tf("selectionchange",!1,t))}}function tb(e,t,n,a){switch(mb(t)){case 2:var l=M2;break;case 8:l=T2;break;default:l=Kd}n=l.bind(null,t,n,e),l=void 0,!yf||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(l=!0),a?l!==void 0?e.addEventListener(t,n,{capture:!0,passive:l}):e.addEventListener(t,n,!0):l!==void 0?e.addEventListener(t,n,{passive:l}):e.addEventListener(t,n,!1)}function nf(e,t,n,a,l){var i=a;if((t&1)===0&&(t&2)===0&&a!==null)e:for(;;){if(a===null)return;var o=a.tag;if(o===3||o===4){var u=a.stateNode.containerInfo;if(u===l)break;if(o===4)for(o=a.return;o!==null;){var r=o.tag;if((r===3||r===4)&&o.stateNode.containerInfo===l)return;o=o.return}for(;u!==null;){if(o=to(u),o===null)return;if(r=o.tag,r===5||r===6||r===26||r===27){a=i=o;continue e}u=u.parentNode}}a=a.return}ep(function(){var s=i,d=rd(n),h=[];e:{var m=pp.get(e);if(m!==void 0){var v=Cs,E=e;switch(e){case"keypress":if(Xr(n)===0)break e;case"keydown":case"keyup":v=jv;break;case"focusin":E="focus",v=Oc;break;case"focusout":E="blur",v=Oc;break;case"beforeblur":case"afterblur":v=Oc;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":v=b0;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":v=Bv;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":v=Kv;break;case fp:case dp:case hp:v=Nv;break;case mp:v=$v;break;case"scroll":case"scrollend":v=Dv;break;case"wheel":v=Pv;break;case"copy":case"cut":case"paste":v=kv;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":v=y0;break;case"toggle":case"beforetoggle":v=ey}var T=(t&4)!==0,B=!T&&(e==="scroll"||e==="scrollend"),b=T?m!==null?m+"Capture":null:m;T=[];for(var f=s,p;f!==null;){var x=f;if(p=x.stateNode,x=x.tag,x!==5&&x!==26&&x!==27||p===null||b===null||(x=Du(f,b),x!=null&&T.push(Xu(f,x,p))),B)break;f=f.return}0<T.length&&(m=new v(m,E,null,n,d),h.push({event:m,listeners:T}))}}if((t&7)===0){e:{if(m=e==="mouseover"||e==="pointerover",v=e==="mouseout"||e==="pointerout",m&&n!==vf&&(E=n.relatedTarget||n.fromElement)&&(to(E)||E[Lo]))break e;if((v||m)&&(m=d.window===d?d:(m=d.ownerDocument)?m.defaultView||m.parentWindow:window,v?(E=n.relatedTarget||n.toElement,v=s,E=E?to(E):null,E!==null&&(B=Vu(E),T=E.tag,E!==B||T!==5&&T!==27&&T!==6)&&(E=null)):(v=null,E=s),v!==E)){if(T=b0,x="onMouseLeave",b="onMouseEnter",f="mouse",(e==="pointerout"||e==="pointerover")&&(T=y0,x="onPointerLeave",b="onPointerEnter",f="pointer"),B=v==null?m:mu(v),p=E==null?m:mu(E),m=new T(x,f+"leave",v,n,d),m.target=B,m.relatedTarget=p,x=null,to(d)===s&&(T=new T(b,f+"enter",E,n,d),T.target=p,T.relatedTarget=B,x=T),B=x,v&&E)t:{for(T=Jy,b=v,f=E,p=0,x=b;x;x=T(x))p++;x=0;for(var S=f;S;S=T(S))x++;for(;0<p-x;)b=T(b),p--;for(;0<x-p;)f=T(f),x--;for(;p--;){if(b===f||f!==null&&b===f.alternate){T=b;break t}b=T(b),f=T(f)}T=null}else T=null;v!==null&&fm(h,m,v,T,!1),E!==null&&B!==null&&fm(h,B,E,T,!0)}}e:{if(m=s?mu(s):window,v=m.nodeName&&m.nodeName.toLowerCase(),v==="select"||v==="input"&&m.type==="file")var H=E0;else if(w0(m))if(op)H=cy;else{H=ry;var z=uy}else v=m.nodeName,!v||v.toLowerCase()!=="input"||m.type!=="checkbox"&&m.type!=="radio"?s&&ud(s.elementType)&&(H=E0):H=sy;if(H&&(H=H(e,s))){ip(h,H,n,d);break e}z&&z(e,m,s),e==="focusout"&&s&&m.type==="number"&&s.memoizedProps.value!=null&&bf(m,"number",m.value)}switch(z=s?mu(s):window,e){case"focusin":(w0(z)||z.contentEditable==="true")&&(lo=z,xf=s,yu=null);break;case"focusout":yu=xf=lo=null;break;case"mousedown":Sf=!0;break;case"contextmenu":case"mouseup":case"dragend":Sf=!1,A0(h,n,d);break;case"selectionchange":if(dy)break;case"keydown":case"keyup":A0(h,n,d)}var k;if(fd)e:{switch(e){case"compositionstart":var q="onCompositionStart";break e;case"compositionend":q="onCompositionEnd";break e;case"compositionupdate":q="onCompositionUpdate";break e}q=void 0}else ao?ap(e,n)&&(q="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(q="onCompositionStart");q&&(np&&n.locale!=="ko"&&(ao||q!=="onCompositionStart"?q==="onCompositionEnd"&&ao&&(k=tp()):(Hl=d,sd="value"in Hl?Hl.value:Hl.textContent,ao=!0)),z=xs(s,q),0<z.length&&(q=new v0(q,e,null,n,d),h.push({event:q,listeners:z}),k?q.data=k:(k=lp(n),k!==null&&(q.data=k)))),(k=ny?ay(e,n):ly(e,n))&&(q=xs(s,"onBeforeInput"),0<q.length&&(z=new v0("onBeforeInput","beforeinput",null,n,d),h.push({event:z,listeners:q}),z.data=k)),Zy(h,e,s,n,d)}eb(h,t)})}function Xu(e,t,n){return{instance:e,listener:t,currentTarget:n}}function xs(e,t){for(var n=t+"Capture",a=[];e!==null;){var l=e,i=l.stateNode;if(l=l.tag,l!==5&&l!==26&&l!==27||i===null||(l=Du(e,n),l!=null&&a.unshift(Xu(e,l,i)),l=Du(e,t),l!=null&&a.push(Xu(e,l,i))),e.tag===3)return a;e=e.return}return[]}function Jy(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function fm(e,t,n,a,l){for(var i=t._reactName,o=[];n!==null&&n!==a;){var u=n,r=u.alternate,s=u.stateNode;if(u=u.tag,r!==null&&r===a)break;u!==5&&u!==26&&u!==27||s===null||(r=s,l?(s=Du(n,i),s!=null&&o.unshift(Xu(n,s,r))):l||(s=Du(n,i),s!=null&&o.push(Xu(n,s,r)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var Py=/\r\n?/g,Iy=/\u0000|\uFFFD/g;function dm(e){return(typeof e=="string"?e:""+e).replace(Py,`
`).replace(Iy,"")}function nb(e,t){return t=dm(t),dm(e)===t}function ot(e,t,n,a,l,i){switch(n){case"children":typeof a=="string"?t==="body"||t==="textarea"&&a===""||So(e,a):(typeof a=="number"||typeof a=="bigint")&&t!=="body"&&So(e,""+a);break;case"className":Er(e,"class",a);break;case"tabIndex":Er(e,"tabindex",a);break;case"dir":case"role":case"viewBox":case"width":case"height":Er(e,n,a);break;case"style":Im(e,a,i);break;case"data":if(t!=="object"){Er(e,"data",a);break}case"src":case"href":if(a===""&&(t!=="a"||n!=="href")){e.removeAttribute(n);break}if(a==null||typeof a=="function"||typeof a=="symbol"||typeof a=="boolean"){e.removeAttribute(n);break}a=kr(""+a),e.setAttribute(n,a);break;case"action":case"formAction":if(typeof a=="function"){e.setAttribute(n,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof i=="function"&&(n==="formAction"?(t!=="input"&&ot(e,t,"name",l.name,l,null),ot(e,t,"formEncType",l.formEncType,l,null),ot(e,t,"formMethod",l.formMethod,l,null),ot(e,t,"formTarget",l.formTarget,l,null)):(ot(e,t,"encType",l.encType,l,null),ot(e,t,"method",l.method,l,null),ot(e,t,"target",l.target,l,null)));if(a==null||typeof a=="symbol"||typeof a=="boolean"){e.removeAttribute(n);break}a=kr(""+a),e.setAttribute(n,a);break;case"onClick":a!=null&&(e.onclick=rl);break;case"onScroll":a!=null&&Oe("scroll",e);break;case"onScrollEnd":a!=null&&Oe("scrollend",e);break;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(_(61));if(n=a.__html,n!=null){if(l.children!=null)throw Error(_(60));e.innerHTML=n}}break;case"multiple":e.multiple=a&&typeof a!="function"&&typeof a!="symbol";break;case"muted":e.muted=a&&typeof a!="function"&&typeof a!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(a==null||typeof a=="function"||typeof a=="boolean"||typeof a=="symbol"){e.removeAttribute("xlink:href");break}n=kr(""+a),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",n);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":a!=null&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,""+a):e.removeAttribute(n);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":a&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,""):e.removeAttribute(n);break;case"capture":case"download":a===!0?e.setAttribute(n,""):a!==!1&&a!=null&&typeof a!="function"&&typeof a!="symbol"?e.setAttribute(n,a):e.removeAttribute(n);break;case"cols":case"rows":case"size":case"span":a!=null&&typeof a!="function"&&typeof a!="symbol"&&!isNaN(a)&&1<=a?e.setAttribute(n,a):e.removeAttribute(n);break;case"rowSpan":case"start":a==null||typeof a=="function"||typeof a=="symbol"||isNaN(a)?e.removeAttribute(n):e.setAttribute(n,a);break;case"popover":Oe("beforetoggle",e),Oe("toggle",e),Gr(e,"popover",a);break;case"xlinkActuate":el(e,"http://www.w3.org/1999/xlink","xlink:actuate",a);break;case"xlinkArcrole":el(e,"http://www.w3.org/1999/xlink","xlink:arcrole",a);break;case"xlinkRole":el(e,"http://www.w3.org/1999/xlink","xlink:role",a);break;case"xlinkShow":el(e,"http://www.w3.org/1999/xlink","xlink:show",a);break;case"xlinkTitle":el(e,"http://www.w3.org/1999/xlink","xlink:title",a);break;case"xlinkType":el(e,"http://www.w3.org/1999/xlink","xlink:type",a);break;case"xmlBase":el(e,"http://www.w3.org/XML/1998/namespace","xml:base",a);break;case"xmlLang":el(e,"http://www.w3.org/XML/1998/namespace","xml:lang",a);break;case"xmlSpace":el(e,"http://www.w3.org/XML/1998/namespace","xml:space",a);break;case"is":Gr(e,"is",a);break;case"innerText":case"textContent":break;default:(!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")&&(n=zv.get(n)||n,Gr(e,n,a))}}function jf(e,t,n,a,l,i){switch(n){case"style":Im(e,a,i);break;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(_(61));if(n=a.__html,n!=null){if(l.children!=null)throw Error(_(60));e.innerHTML=n}}break;case"children":typeof a=="string"?So(e,a):(typeof a=="number"||typeof a=="bigint")&&So(e,""+a);break;case"onScroll":a!=null&&Oe("scroll",e);break;case"onScrollEnd":a!=null&&Oe("scrollend",e);break;case"onClick":a!=null&&(e.onclick=rl);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!Wm.hasOwnProperty(n))e:{if(n[0]==="o"&&n[1]==="n"&&(l=n.endsWith("Capture"),t=n.slice(2,l?n.length-7:void 0),i=e[kn]||null,i=i!=null?i[n]:null,typeof i=="function"&&e.removeEventListener(t,i,l),typeof a=="function")){typeof i!="function"&&i!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(t,a,l);break e}n in e?e[n]=a:a===!0?e.setAttribute(n,""):Gr(e,n,a)}}}function rn(e,t,n){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Oe("error",e),Oe("load",e);var a=!1,l=!1,i;for(i in n)if(n.hasOwnProperty(i)){var o=n[i];if(o!=null)switch(i){case"src":a=!0;break;case"srcSet":l=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(_(137,t));default:ot(e,t,i,o,n,null)}}l&&ot(e,t,"srcSet",n.srcSet,n,null),a&&ot(e,t,"src",n.src,n,null);return;case"input":Oe("invalid",e);var u=i=o=l=null,r=null,s=null;for(a in n)if(n.hasOwnProperty(a)){var d=n[a];if(d!=null)switch(a){case"name":l=d;break;case"type":o=d;break;case"checked":r=d;break;case"defaultChecked":s=d;break;case"value":i=d;break;case"defaultValue":u=d;break;case"children":case"dangerouslySetInnerHTML":if(d!=null)throw Error(_(137,t));break;default:ot(e,t,a,d,n,null)}}$m(e,i,u,r,s,o,l,!1);return;case"select":Oe("invalid",e),a=o=i=null;for(l in n)if(n.hasOwnProperty(l)&&(u=n[l],u!=null))switch(l){case"value":i=u;break;case"defaultValue":o=u;break;case"multiple":a=u;default:ot(e,t,l,u,n,null)}t=i,n=o,e.multiple=!!a,t!=null?ho(e,!!a,t,!1):n!=null&&ho(e,!!a,n,!0);return;case"textarea":Oe("invalid",e),i=l=a=null;for(o in n)if(n.hasOwnProperty(o)&&(u=n[o],u!=null))switch(o){case"value":a=u;break;case"defaultValue":l=u;break;case"children":i=u;break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(_(91));break;default:ot(e,t,o,u,n,null)}Pm(e,a,l,i);return;case"option":for(r in n)n.hasOwnProperty(r)&&(a=n[r],a!=null)&&(r==="selected"?e.selected=a&&typeof a!="function"&&typeof a!="symbol":ot(e,t,r,a,n,null));return;case"dialog":Oe("beforetoggle",e),Oe("toggle",e),Oe("cancel",e),Oe("close",e);break;case"iframe":case"object":Oe("load",e);break;case"video":case"audio":for(a=0;a<Hu.length;a++)Oe(Hu[a],e);break;case"image":Oe("error",e),Oe("load",e);break;case"details":Oe("toggle",e);break;case"embed":case"source":case"link":Oe("error",e),Oe("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(s in n)if(n.hasOwnProperty(s)&&(a=n[s],a!=null))switch(s){case"children":case"dangerouslySetInnerHTML":throw Error(_(137,t));default:ot(e,t,s,a,n,null)}return;default:if(ud(t)){for(d in n)n.hasOwnProperty(d)&&(a=n[d],a!==void 0&&jf(e,t,d,a,n,void 0));return}}for(u in n)n.hasOwnProperty(u)&&(a=n[u],a!=null&&ot(e,t,u,a,n,null))}function e2(e,t,n,a){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var l=null,i=null,o=null,u=null,r=null,s=null,d=null;for(v in n){var h=n[v];if(n.hasOwnProperty(v)&&h!=null)switch(v){case"checked":break;case"value":break;case"defaultValue":r=h;default:a.hasOwnProperty(v)||ot(e,t,v,null,a,h)}}for(var m in a){var v=a[m];if(h=n[m],a.hasOwnProperty(m)&&(v!=null||h!=null))switch(m){case"type":i=v;break;case"name":l=v;break;case"checked":s=v;break;case"defaultChecked":d=v;break;case"value":o=v;break;case"defaultValue":u=v;break;case"children":case"dangerouslySetInnerHTML":if(v!=null)throw Error(_(137,t));break;default:v!==h&&ot(e,t,m,v,a,h)}}gf(e,o,u,r,s,d,i,l);return;case"select":v=o=u=m=null;for(i in n)if(r=n[i],n.hasOwnProperty(i)&&r!=null)switch(i){case"value":break;case"multiple":v=r;default:a.hasOwnProperty(i)||ot(e,t,i,null,a,r)}for(l in a)if(i=a[l],r=n[l],a.hasOwnProperty(l)&&(i!=null||r!=null))switch(l){case"value":m=i;break;case"defaultValue":u=i;break;case"multiple":o=i;default:i!==r&&ot(e,t,l,i,a,r)}t=u,n=o,a=v,m!=null?ho(e,!!n,m,!1):!!a!=!!n&&(t!=null?ho(e,!!n,t,!0):ho(e,!!n,n?[]:"",!1));return;case"textarea":v=m=null;for(u in n)if(l=n[u],n.hasOwnProperty(u)&&l!=null&&!a.hasOwnProperty(u))switch(u){case"value":break;case"children":break;default:ot(e,t,u,null,a,l)}for(o in a)if(l=a[o],i=n[o],a.hasOwnProperty(o)&&(l!=null||i!=null))switch(o){case"value":m=l;break;case"defaultValue":v=l;break;case"children":break;case"dangerouslySetInnerHTML":if(l!=null)throw Error(_(91));break;default:l!==i&&ot(e,t,o,l,a,i)}Jm(e,m,v);return;case"option":for(var E in n)m=n[E],n.hasOwnProperty(E)&&m!=null&&!a.hasOwnProperty(E)&&(E==="selected"?e.selected=!1:ot(e,t,E,null,a,m));for(r in a)m=a[r],v=n[r],a.hasOwnProperty(r)&&m!==v&&(m!=null||v!=null)&&(r==="selected"?e.selected=m&&typeof m!="function"&&typeof m!="symbol":ot(e,t,r,m,a,v));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var T in n)m=n[T],n.hasOwnProperty(T)&&m!=null&&!a.hasOwnProperty(T)&&ot(e,t,T,null,a,m);for(s in a)if(m=a[s],v=n[s],a.hasOwnProperty(s)&&m!==v&&(m!=null||v!=null))switch(s){case"children":case"dangerouslySetInnerHTML":if(m!=null)throw Error(_(137,t));break;default:ot(e,t,s,m,a,v)}return;default:if(ud(t)){for(var B in n)m=n[B],n.hasOwnProperty(B)&&m!==void 0&&!a.hasOwnProperty(B)&&jf(e,t,B,void 0,a,m);for(d in a)m=a[d],v=n[d],!a.hasOwnProperty(d)||m===v||m===void 0&&v===void 0||jf(e,t,d,m,a,v);return}}for(var b in n)m=n[b],n.hasOwnProperty(b)&&m!=null&&!a.hasOwnProperty(b)&&ot(e,t,b,null,a,m);for(h in a)m=a[h],v=n[h],!a.hasOwnProperty(h)||m===v||m==null&&v==null||ot(e,t,h,m,a,v)}function hm(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function t2(){if(typeof performance.getEntriesByType=="function"){for(var e=0,t=0,n=performance.getEntriesByType("resource"),a=0;a<n.length;a++){var l=n[a],i=l.transferSize,o=l.initiatorType,u=l.duration;if(i&&u&&hm(o)){for(o=0,u=l.responseEnd,a+=1;a<n.length;a++){var r=n[a],s=r.startTime;if(s>u)break;var d=r.transferSize,h=r.initiatorType;d&&hm(h)&&(r=r.responseEnd,o+=d*(r<u?1:(u-s)/(r-s)))}if(--a,t+=8*(i+o)/(l.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var Qf=null,Wf=null;function Ss(e){return e.nodeType===9?e:e.ownerDocument}function mm(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function ab(e,t){if(e===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&t==="foreignObject"?0:e}function Kf(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.children=="bigint"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var af=null;function n2(){var e=window.event;return e&&e.type==="popstate"?e===af?!1:(af=e,!0):(af=null,!1)}var lb=typeof setTimeout=="function"?setTimeout:void 0,a2=typeof clearTimeout=="function"?clearTimeout:void 0,pm=typeof Promise=="function"?Promise:void 0,l2=typeof queueMicrotask=="function"?queueMicrotask:typeof pm<"u"?function(e){return pm.resolve(null).then(e).catch(i2)}:lb;function i2(e){setTimeout(function(){throw e})}function ai(e){return e==="head"}function gm(e,t){var n=t,a=0;do{var l=n.nextSibling;if(e.removeChild(n),l&&l.nodeType===8)if(n=l.data,n==="/$"||n==="/&"){if(a===0){e.removeChild(l),zo(t);return}a--}else if(n==="$"||n==="$?"||n==="$~"||n==="$!"||n==="&")a++;else if(n==="html")zu(e.ownerDocument.documentElement);else if(n==="head"){n=e.ownerDocument.head,zu(n);for(var i=n.firstChild;i;){var o=i.nextSibling,u=i.nodeName;i[Ku]||u==="SCRIPT"||u==="STYLE"||u==="LINK"&&i.rel.toLowerCase()==="stylesheet"||n.removeChild(i),i=o}}else n==="body"&&zu(e.ownerDocument.body);n=l}while(n);zo(t)}function bm(e,t){var n=e;e=0;do{var a=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display="none"):(n.style.display=n._stashedDisplay||"",n.getAttribute("style")===""&&n.removeAttribute("style")):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=""):n.nodeValue=n._stashedText||""),a&&a.nodeType===8)if(n=a.data,n==="/$"){if(e===0)break;e--}else n!=="$"&&n!=="$?"&&n!=="$~"&&n!=="$!"||e++;n=a}while(n)}function Zf(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case"HTML":case"HEAD":case"BODY":Zf(n),od(n);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(n.rel.toLowerCase()==="stylesheet")continue}e.removeChild(n)}}function o2(e,t,n,a){for(;e.nodeType===1;){var l=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!a&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(a){if(!e[Ku])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(i=e.getAttribute("rel"),i==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(i!==l.rel||e.getAttribute("href")!==(l.href==null||l.href===""?null:l.href)||e.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin)||e.getAttribute("title")!==(l.title==null?null:l.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(i=e.getAttribute("src"),(i!==(l.src==null?null:l.src)||e.getAttribute("type")!==(l.type==null?null:l.type)||e.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin))&&i&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(t==="input"&&e.type==="hidden"){var i=l.name==null?null:""+l.name;if(l.type==="hidden"&&e.getAttribute("name")===i)return e}else return e;if(e=fa(e.nextSibling),e===null)break}return null}function u2(e,t,n){if(t==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!n||(e=fa(e.nextSibling),e===null))return null;return e}function ib(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t||(e=fa(e.nextSibling),e===null))return null;return e}function $f(e){return e.data==="$?"||e.data==="$~"}function Jf(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function r2(e,t){var n=e.ownerDocument;if(e.data==="$~")e._reactRetry=t;else if(e.data!=="$?"||n.readyState!=="loading")t();else{var a=function(){t(),n.removeEventListener("DOMContentLoaded",a)};n.addEventListener("DOMContentLoaded",a),e._reactRetry=a}}function fa(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return e}var Pf=null;function vm(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"||n==="/&"){if(t===0)return fa(e.nextSibling);t--}else n!=="$"&&n!=="$!"&&n!=="$?"&&n!=="$~"&&n!=="&"||t++}e=e.nextSibling}return null}function ym(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"){if(t===0)return e;t--}else n!=="/$"&&n!=="/&"||t++}e=e.previousSibling}return null}function ob(e,t,n){switch(t=Ss(n),e){case"html":if(e=t.documentElement,!e)throw Error(_(452));return e;case"head":if(e=t.head,!e)throw Error(_(453));return e;case"body":if(e=t.body,!e)throw Error(_(454));return e;default:throw Error(_(451))}}function zu(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);od(e)}var da=new Map,xm=new Set;function ws(e){return typeof e.getRootNode=="function"?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var vl=et.d;et.d={f:s2,r:c2,D:f2,C:d2,L:h2,m:m2,X:g2,S:p2,M:b2};function s2(){var e=vl.f(),t=Hs();return e||t}function c2(e){var t=Do(e);t!==null&&t.tag===5&&t.type==="form"?Ip(t):vl.r(e)}var Uo=typeof document>"u"?null:document;function ub(e,t,n){var a=Uo;if(a&&typeof t=="string"&&t){var l=ua(t);l='link[rel="'+e+'"][href="'+l+'"]',typeof n=="string"&&(l+='[crossorigin="'+n+'"]'),xm.has(l)||(xm.add(l),e={rel:e,crossOrigin:n,href:t},a.querySelector(l)===null&&(t=a.createElement("link"),rn(t,"link",e),Pt(t),a.head.appendChild(t)))}}function f2(e){vl.D(e),ub("dns-prefetch",e,null)}function d2(e,t){vl.C(e,t),ub("preconnect",e,t)}function h2(e,t,n){vl.L(e,t,n);var a=Uo;if(a&&e&&t){var l='link[rel="preload"][as="'+ua(t)+'"]';t==="image"&&n&&n.imageSrcSet?(l+='[imagesrcset="'+ua(n.imageSrcSet)+'"]',typeof n.imageSizes=="string"&&(l+='[imagesizes="'+ua(n.imageSizes)+'"]')):l+='[href="'+ua(e)+'"]';var i=l;switch(t){case"style":i=Co(e);break;case"script":i=No(e)}da.has(i)||(e=St({rel:"preload",href:t==="image"&&n&&n.imageSrcSet?void 0:e,as:t},n),da.set(i,e),a.querySelector(l)!==null||t==="style"&&a.querySelector(er(i))||t==="script"&&a.querySelector(tr(i))||(t=a.createElement("link"),rn(t,"link",e),Pt(t),a.head.appendChild(t)))}}function m2(e,t){vl.m(e,t);var n=Uo;if(n&&e){var a=t&&typeof t.as=="string"?t.as:"script",l='link[rel="modulepreload"][as="'+ua(a)+'"][href="'+ua(e)+'"]',i=l;switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":i=No(e)}if(!da.has(i)&&(e=St({rel:"modulepreload",href:e},t),da.set(i,e),n.querySelector(l)===null)){switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(n.querySelector(tr(i)))return}a=n.createElement("link"),rn(a,"link",e),Pt(a),n.head.appendChild(a)}}}function p2(e,t,n){vl.S(e,t,n);var a=Uo;if(a&&e){var l=fo(a).hoistableStyles,i=Co(e);t=t||"default";var o=l.get(i);if(!o){var u={loading:0,preload:null};if(o=a.querySelector(er(i)))u.loading=5;else{e=St({rel:"stylesheet",href:e,"data-precedence":t},n),(n=da.get(i))&&jd(e,n);var r=o=a.createElement("link");Pt(r),rn(r,"link",e),r._p=new Promise(function(s,d){r.onload=s,r.onerror=d}),r.addEventListener("load",function(){u.loading|=1}),r.addEventListener("error",function(){u.loading|=2}),u.loading|=4,Kr(o,t,a)}o={type:"stylesheet",instance:o,count:1,state:u},l.set(i,o)}}}function g2(e,t){vl.X(e,t);var n=Uo;if(n&&e){var a=fo(n).hoistableScripts,l=No(e),i=a.get(l);i||(i=n.querySelector(tr(l)),i||(e=St({src:e,async:!0},t),(t=da.get(l))&&Qd(e,t),i=n.createElement("script"),Pt(i),rn(i,"link",e),n.head.appendChild(i)),i={type:"script",instance:i,count:1,state:null},a.set(l,i))}}function b2(e,t){vl.M(e,t);var n=Uo;if(n&&e){var a=fo(n).hoistableScripts,l=No(e),i=a.get(l);i||(i=n.querySelector(tr(l)),i||(e=St({src:e,async:!0,type:"module"},t),(t=da.get(l))&&Qd(e,t),i=n.createElement("script"),Pt(i),rn(i,"link",e),n.head.appendChild(i)),i={type:"script",instance:i,count:1,state:null},a.set(l,i))}}function Sm(e,t,n,a){var l=(l=Yl.current)?ws(l):null;if(!l)throw Error(_(446));switch(e){case"meta":case"title":return null;case"style":return typeof n.precedence=="string"&&typeof n.href=="string"?(t=Co(n.href),n=fo(l).hoistableStyles,a=n.get(t),a||(a={type:"style",instance:null,count:0,state:null},n.set(t,a)),a):{type:"void",instance:null,count:0,state:null};case"link":if(n.rel==="stylesheet"&&typeof n.href=="string"&&typeof n.precedence=="string"){e=Co(n.href);var i=fo(l).hoistableStyles,o=i.get(e);if(o||(l=l.ownerDocument||l,o={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},i.set(e,o),(i=l.querySelector(er(e)))&&!i._p&&(o.instance=i,o.state.loading=5),da.has(e)||(n={rel:"preload",as:"style",href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},da.set(e,n),i||v2(l,e,n,o.state))),t&&a===null)throw Error(_(528,""));return o}if(t&&a!==null)throw Error(_(529,""));return null;case"script":return t=n.async,n=n.src,typeof n=="string"&&t&&typeof t!="function"&&typeof t!="symbol"?(t=No(n),n=fo(l).hoistableScripts,a=n.get(t),a||(a={type:"script",instance:null,count:0,state:null},n.set(t,a)),a):{type:"void",instance:null,count:0,state:null};default:throw Error(_(444,e))}}function Co(e){return'href="'+ua(e)+'"'}function er(e){return'link[rel="stylesheet"]['+e+"]"}function rb(e){return St({},e,{"data-precedence":e.precedence,precedence:null})}function v2(e,t,n,a){e.querySelector('link[rel="preload"][as="style"]['+t+"]")?a.loading=1:(t=e.createElement("link"),a.preload=t,t.addEventListener("load",function(){return a.loading|=1}),t.addEventListener("error",function(){return a.loading|=2}),rn(t,"link",n),Pt(t),e.head.appendChild(t))}function No(e){return'[src="'+ua(e)+'"]'}function tr(e){return"script[async]"+e}function wm(e,t,n){if(t.count++,t.instance===null)switch(t.type){case"style":var a=e.querySelector('style[data-href~="'+ua(n.href)+'"]');if(a)return t.instance=a,Pt(a),a;var l=St({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return a=(e.ownerDocument||e).createElement("style"),Pt(a),rn(a,"style",l),Kr(a,n.precedence,e),t.instance=a;case"stylesheet":l=Co(n.href);var i=e.querySelector(er(l));if(i)return t.state.loading|=4,t.instance=i,Pt(i),i;a=rb(n),(l=da.get(l))&&jd(a,l),i=(e.ownerDocument||e).createElement("link"),Pt(i);var o=i;return o._p=new Promise(function(u,r){o.onload=u,o.onerror=r}),rn(i,"link",a),t.state.loading|=4,Kr(i,n.precedence,e),t.instance=i;case"script":return i=No(n.src),(l=e.querySelector(tr(i)))?(t.instance=l,Pt(l),l):(a=n,(l=da.get(i))&&(a=St({},n),Qd(a,l)),e=e.ownerDocument||e,l=e.createElement("script"),Pt(l),rn(l,"link",a),e.head.appendChild(l),t.instance=l);case"void":return null;default:throw Error(_(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(a=t.instance,t.state.loading|=4,Kr(a,n.precedence,e));return t.instance}function Kr(e,t,n){for(var a=n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),l=a.length?a[a.length-1]:null,i=l,o=0;o<a.length;o++){var u=a[o];if(u.dataset.precedence===t)i=u;else if(i!==l)break}i?i.parentNode.insertBefore(e,i.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function jd(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function Qd(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}var Zr=null;function Em(e,t,n){if(Zr===null){var a=new Map,l=Zr=new Map;l.set(n,a)}else l=Zr,a=l.get(n),a||(a=new Map,l.set(n,a));if(a.has(e))return a;for(a.set(e,null),n=n.getElementsByTagName(e),l=0;l<n.length;l++){var i=n[l];if(!(i[Ku]||i[ln]||e==="link"&&i.getAttribute("rel")==="stylesheet")&&i.namespaceURI!=="http://www.w3.org/2000/svg"){var o=i.getAttribute(t)||"";o=e+o;var u=a.get(o);u?u.push(i):a.set(o,[i])}}return a}function Mm(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t==="title"?e.querySelector("head > title"):null)}function y2(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!="string"||typeof t.href!="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!="string"||typeof t.href!="string"||t.href===""||t.onLoad||t.onError)break;return t.rel==="stylesheet"?(e=t.disabled,typeof t.precedence=="string"&&e==null):!0;case"script":if(t.async&&typeof t.async!="function"&&typeof t.async!="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src=="string")return!0}return!1}function sb(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function x2(e,t,n,a){if(n.type==="stylesheet"&&(typeof a.media!="string"||matchMedia(a.media).matches!==!1)&&(n.state.loading&4)===0){if(n.instance===null){var l=Co(a.href),i=t.querySelector(er(l));if(i){t=i._p,t!==null&&typeof t=="object"&&typeof t.then=="function"&&(e.count++,e=Es.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=i,Pt(i);return}i=t.ownerDocument||t,a=rb(a),(l=da.get(l))&&jd(a,l),i=i.createElement("link"),Pt(i);var o=i;o._p=new Promise(function(u,r){o.onload=u,o.onerror=r}),rn(i,"link",a),n.instance=i}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&(n.state.loading&3)===0&&(e.count++,n=Es.bind(e),t.addEventListener("load",n),t.addEventListener("error",n))}}var lf=0;function S2(e,t){return e.stylesheets&&e.count===0&&$r(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var a=setTimeout(function(){if(e.stylesheets&&$r(e,e.stylesheets),e.unsuspend){var i=e.unsuspend;e.unsuspend=null,i()}},6e4+t);0<e.imgBytes&&lf===0&&(lf=62500*t2());var l=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&$r(e,e.stylesheets),e.unsuspend)){var i=e.unsuspend;e.unsuspend=null,i()}},(e.imgBytes>lf?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(a),clearTimeout(l)}}:null}function Es(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)$r(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var Ms=null;function $r(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Ms=new Map,t.forEach(w2,e),Ms=null,Es.call(e))}function w2(e,t){if(!(t.state.loading&4)){var n=Ms.get(e);if(n)var a=n.get(null);else{n=new Map,Ms.set(e,n);for(var l=e.querySelectorAll("link[data-precedence],style[data-precedence]"),i=0;i<l.length;i++){var o=l[i];(o.nodeName==="LINK"||o.getAttribute("media")!=="not all")&&(n.set(o.dataset.precedence,o),a=o)}a&&n.set(null,a)}l=t.instance,o=l.getAttribute("data-precedence"),i=n.get(o)||a,i===a&&n.set(null,l),n.set(o,l),this.count++,a=Es.bind(this),l.addEventListener("load",a),l.addEventListener("error",a),i?i.parentNode.insertBefore(l,i.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(l,e.firstChild)),t.state.loading|=4}}var qu={$$typeof:ul,Provider:null,Consumer:null,_currentValue:pi,_currentValue2:pi,_threadCount:0};function E2(e,t,n,a,l,i,o,u,r){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Lc(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Lc(0),this.hiddenUpdates=Lc(null),this.identifierPrefix=a,this.onUncaughtError=l,this.onCaughtError=i,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=r,this.incompleteTransitions=new Map}function cb(e,t,n,a,l,i,o,u,r,s,d,h){return e=new E2(e,t,n,o,r,s,d,h,u),t=1,i===!0&&(t|=24),i=jn(3,null,null,t),e.current=i,i.stateNode=e,t=vd(),t.refCount++,e.pooledCache=t,t.refCount++,i.memoizedState={element:a,isDehydrated:n,cache:t},Sd(i),e}function fb(e){return e?(e=uo,e):uo}function db(e,t,n,a,l,i){l=fb(l),a.context===null?a.context=l:a.pendingContext=l,a=jl(t),a.payload={element:n},i=i===void 0?null:i,i!==null&&(a.callback=i),n=Ql(e,a,t),n!==null&&(Gn(n,e,t),Su(n,e,t))}function Tm(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function Wd(e,t){Tm(e,t),(e=e.alternate)&&Tm(e,t)}function hb(e){if(e.tag===13||e.tag===31){var t=Ci(e,67108864);t!==null&&Gn(t,e,67108864),Wd(e,67108864)}}function Rm(e){if(e.tag===13||e.tag===31){var t=$n();t=ld(t);var n=Ci(e,t);n!==null&&Gn(n,e,t),Wd(e,t)}}var Ts=!0;function M2(e,t,n,a){var l=xe.T;xe.T=null;var i=et.p;try{et.p=2,Kd(e,t,n,a)}finally{et.p=i,xe.T=l}}function T2(e,t,n,a){var l=xe.T;xe.T=null;var i=et.p;try{et.p=8,Kd(e,t,n,a)}finally{et.p=i,xe.T=l}}function Kd(e,t,n,a){if(Ts){var l=If(a);if(l===null)nf(e,t,a,Rs,n),Am(e,a);else if(A2(l,e,t,n,a))a.stopPropagation();else if(Am(e,a),t&4&&-1<R2.indexOf(e)){for(;l!==null;){var i=Do(l);if(i!==null)switch(i.tag){case 3:if(i=i.stateNode,i.current.memoizedState.isDehydrated){var o=di(i.pendingLanes);if(o!==0){var u=i;for(u.pendingLanes|=2,u.entangledLanes|=2;o;){var r=1<<31-Zn(o);u.entanglements[1]|=r,o&=~r}Na(i),(Ie&6)===0&&(ps=Wn()+500,Iu(0,!1))}}break;case 31:case 13:u=Ci(i,2),u!==null&&Gn(u,i,2),Hs(),Wd(i,2)}if(i=If(a),i===null&&nf(e,t,a,Rs,n),i===l)break;l=i}l!==null&&a.stopPropagation()}else nf(e,t,a,null,n)}}function If(e){return e=rd(e),Zd(e)}var Rs=null;function Zd(e){if(Rs=null,e=to(e),e!==null){var t=Vu(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=Bm(t),e!==null)return e;e=null}else if(n===31){if(e=Om(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return Rs=e,null}function mb(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(hv()){case km:return 2;case Hm:return 8;case ts:case mv:return 32;case Xm:return 268435456;default:return 32}default:return 32}}var ed=!1,Zl=null,$l=null,Jl=null,Fu=new Map,Yu=new Map,Gl=[],R2="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Am(e,t){switch(e){case"focusin":case"focusout":Zl=null;break;case"dragenter":case"dragleave":$l=null;break;case"mouseover":case"mouseout":Jl=null;break;case"pointerover":case"pointerout":Fu.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Yu.delete(t.pointerId)}}function cu(e,t,n,a,l,i){return e===null||e.nativeEvent!==i?(e={blockedOn:t,domEventName:n,eventSystemFlags:a,nativeEvent:i,targetContainers:[l]},t!==null&&(t=Do(t),t!==null&&hb(t)),e):(e.eventSystemFlags|=a,t=e.targetContainers,l!==null&&t.indexOf(l)===-1&&t.push(l),e)}function A2(e,t,n,a,l){switch(t){case"focusin":return Zl=cu(Zl,e,t,n,a,l),!0;case"dragenter":return $l=cu($l,e,t,n,a,l),!0;case"mouseover":return Jl=cu(Jl,e,t,n,a,l),!0;case"pointerover":var i=l.pointerId;return Fu.set(i,cu(Fu.get(i)||null,e,t,n,a,l)),!0;case"gotpointercapture":return i=l.pointerId,Yu.set(i,cu(Yu.get(i)||null,e,t,n,a,l)),!0}return!1}function pb(e){var t=to(e.target);if(t!==null){var n=Vu(t);if(n!==null){if(t=n.tag,t===13){if(t=Bm(n),t!==null){e.blockedOn=t,c0(e.priority,function(){Rm(n)});return}}else if(t===31){if(t=Om(n),t!==null){e.blockedOn=t,c0(e.priority,function(){Rm(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Jr(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=If(e.nativeEvent);if(n===null){n=e.nativeEvent;var a=new n.constructor(n.type,n);vf=a,n.target.dispatchEvent(a),vf=null}else return t=Do(n),t!==null&&hb(t),e.blockedOn=n,!1;t.shift()}return!0}function Cm(e,t,n){Jr(e)&&n.delete(t)}function C2(){ed=!1,Zl!==null&&Jr(Zl)&&(Zl=null),$l!==null&&Jr($l)&&($l=null),Jl!==null&&Jr(Jl)&&(Jl=null),Fu.forEach(Cm),Yu.forEach(Cm)}function Ur(e,t){e.blockedOn===t&&(e.blockedOn=null,ed||(ed=!0,Qt.unstable_scheduleCallback(Qt.unstable_NormalPriority,C2)))}var Nr=null;function zm(e){Nr!==e&&(Nr=e,Qt.unstable_scheduleCallback(Qt.unstable_NormalPriority,function(){Nr===e&&(Nr=null);for(var t=0;t<e.length;t+=3){var n=e[t],a=e[t+1],l=e[t+2];if(typeof a!="function"){if(Zd(a||n)===null)continue;break}var i=Do(n);i!==null&&(e.splice(t,3),t-=3,Of(i,{pending:!0,data:l,method:n.method,action:a},a,l))}}))}function zo(e){function t(r){return Ur(r,e)}Zl!==null&&Ur(Zl,e),$l!==null&&Ur($l,e),Jl!==null&&Ur(Jl,e),Fu.forEach(t),Yu.forEach(t);for(var n=0;n<Gl.length;n++){var a=Gl[n];a.blockedOn===e&&(a.blockedOn=null)}for(;0<Gl.length&&(n=Gl[0],n.blockedOn===null);)pb(n),n.blockedOn===null&&Gl.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(a=0;a<n.length;a+=3){var l=n[a],i=n[a+1],o=l[kn]||null;if(typeof i=="function")o||zm(n);else if(o){var u=null;if(i&&i.hasAttribute("formAction")){if(l=i,o=i[kn]||null)u=o.formAction;else if(Zd(l)!==null)continue}else u=o.action;typeof u=="function"?n[a+1]=u:(n.splice(a,3),a-=3),zm(n)}}}function gb(){function e(i){i.canIntercept&&i.info==="react-transition"&&i.intercept({handler:function(){return new Promise(function(o){return l=o})},focusReset:"manual",scroll:"manual"})}function t(){l!==null&&(l(),l=null),a||setTimeout(n,20)}function n(){if(!a&&!navigation.transition){var i=navigation.currentEntry;i&&i.url!=null&&navigation.navigate(i.url,{state:i.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var a=!1,l=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(n,100),function(){a=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),l!==null&&(l(),l=null)}}}function $d(e){this._internalRoot=e}Fs.prototype.render=$d.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(_(409));var n=t.current,a=$n();db(n,a,e,t,null,null)};Fs.prototype.unmount=$d.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;db(e.current,2,null,e,null,null),Hs(),t[Lo]=null}};function Fs(e){this._internalRoot=e}Fs.prototype.unstable_scheduleHydration=function(e){if(e){var t=jm();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Gl.length&&t!==0&&t<Gl[n].priority;n++);Gl.splice(n,0,e),n===0&&pb(e)}};var Lm=Dm.version;if(Lm!=="19.2.8")throw Error(_(527,Lm,"19.2.8"));et.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(_(188)):(e=Object.keys(e).join(","),Error(_(268,e)));return e=ov(t),e=e!==null?Um(e):null,e=e===null?null:e.stateNode,e};var z2={bundleType:0,version:"19.2.8",rendererPackageName:"react-dom",currentDispatcherRef:xe,reconcilerVersion:"19.2.8"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(fu=__REACT_DEVTOOLS_GLOBAL_HOOK__,!fu.isDisabled&&fu.supportsFiber))try{ju=fu.inject(z2),Kn=fu}catch{}var fu;Ys.createRoot=function(e,t){if(!_m(e))throw Error(_(299));var n=!1,a="",l=ug,i=rg,o=sg;return t!=null&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(a=t.identifierPrefix),t.onUncaughtError!==void 0&&(l=t.onUncaughtError),t.onCaughtError!==void 0&&(i=t.onCaughtError),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),t=cb(e,1,!1,null,null,n,a,null,l,i,o,gb),e[Lo]=t.current,Vd(e),new $d(t)};Ys.hydrateRoot=function(e,t,n){if(!_m(e))throw Error(_(299));var a=!1,l="",i=ug,o=rg,u=sg,r=null;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(l=n.identifierPrefix),n.onUncaughtError!==void 0&&(i=n.onUncaughtError),n.onCaughtError!==void 0&&(o=n.onCaughtError),n.onRecoverableError!==void 0&&(u=n.onRecoverableError),n.formState!==void 0&&(r=n.formState)),t=cb(e,1,!0,t,n??null,a,l,r,i,o,u,gb),t.context=fb(null),n=t.current,a=$n(),a=ld(a),l=jl(a),l.callback=null,Ql(n,l,a),n=a,t.current.lanes=n,Wu(t,n),Na(t),e[Lo]=t.current,Vd(e),new Fs(t)};Ys.version="19.2.8"});var xb=za((VS,yb)=>{"use strict";function vb(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(vb)}catch(e){console.error(e)}}vb(),yb.exports=bb()});var Xb=za(Ws=>{"use strict";/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var J2=Symbol.for("react.transitional.element"),P2=Symbol.for("react.fragment");function Hb(e,t,n){var a=null;if(n!==void 0&&(a=""+n),t.key!==void 0&&(a=""+t.key),"key"in t){n={};for(var l in t)l!=="key"&&(n[l]=t[l])}else n=t;return t=n.ref,{$$typeof:J2,type:e,key:a,ref:t!==void 0?t:null,props:n}}Ws.Fragment=P2;Ws.jsx=Hb;Ws.jsxs=Hb});var wl=za((ZS,qb)=>{"use strict";qb.exports=Xb()});var Th=Fn(xb()),Ml=Fn(si());var bn=Fn(si(),1);var L2=["TopLeft","TopRight","BottomRight","BottomLeft"];function D2(e,t,n){let a=e.borderTopLeftRadius;return!a.includes("%")&&!a.includes(" ")&&a===e.borderTopRightRadius&&a===e.borderBottomRightRadius&&a===e.borderBottomLeftRadius?Math.min(parseFloat(a)||0,t/2,n/2):L2.map(l=>{let[i="0",o=i]=e[`border${l}Radius`].split(" ");return{x:Math.max(0,Li(i,t)),y:Math.max(0,Li(o,n))}})}var zb=e=>typeof e=="number"?e>0:e.some(t=>t.x>0&&t.y>0),_2=(e,t)=>typeof e=="number"?Math.max(0,e-t):e.map(n=>({x:Math.max(0,n.x-t),y:Math.max(0,n.y-t)})),ar=e=>!!e&&e!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function yl(e,t){let n=[],a=0,l=0;for(let i=0;i<e.length;i++){let o=e[i];o==="("?a++:o===")"?a--:o===t&&a===0&&(n.push(e.slice(l,i)),l=i+1)}return n.push(e.slice(l)),n.map(i=>i.trim()).filter(Boolean)}var Li=(e,t)=>e.endsWith("%")?t*parseFloat(e)/100:parseFloat(e)||0;function Go(e,t){if(!e)return t/2;let n=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(e);return n?t*Number(n[1])/100+(n[2]==="-"?-1:1)*Number(n[3]):/^-?[\d.]/.test(e)?Li(e,t):e==="left"||e==="top"?0:e==="right"||e==="bottom"?t:t/2}function eh(e,t,n){let[a,l,i,o]=yl(e," ");return o?[a==="right"?t-Go(l,t):Go(l,t),i==="bottom"?n-Go(o,n):Go(o,n)]:((a==="top"||a==="bottom"||l==="left"||l==="right")&&([a,l]=[l,a]),[Go(a,t),Go(l,n)])}var Sb=new WeakMap;function Ho(e,t=""){let n=Sb.get(e);if(n&&n.key===t)return n.ok;let a=!1;try{let l=document.createElement("canvas");l.width=l.height=1;let i=l.getContext("2d",{willReadFrequently:!0});i&&(i.drawImage(e,0,0,1,1),i.getImageData(0,0,1,1),a=!0)}catch{}return Sb.set(e,{key:t,ok:a}),a}var Jd=new WeakMap;function th(e,t){if(e.complete)return e.naturalWidth>0;if(!t)return!1;let n=Jd.get(e);if(!n){let a=n=new Set;Jd.set(e,a),e.addEventListener("load",()=>{Jd.delete(e),a.forEach(l=>l())},{once:!0})}return n.add(t),!1}var B2=e=>{try{let t=new URL(e,location.href);return t.protocol==="data:"||t.protocol==="blob:"||t.origin===location.origin}catch{return!1}},Vs=new Map;function Lb(e){let t=Vs.get(e);return t||(Vs.size>200&&Vs.clear(),t=new Image,B2(e)||(t.crossOrigin="anonymous"),t.decoding="async",t.src=e,Vs.set(e,t)),t}function wb(e,t,n,a,l,i,o){let u=o.objectFit,r=l.w,s=l.h;if(u!=="fill"){let v=Math.min(l.w/n,l.h/a),E=u==="cover"?Math.max(l.w/n,l.h/a):u==="none"?1:u==="scale-down"?Math.min(1,v):v;r=n*E,s=a*E}let[d,h]=eh(o.objectPosition,l.w-r,l.h-s),m=zb(i)||r>l.w+.5||s>l.h+.5;m&&(e.save(),e.beginPath(),e.roundRect(l.x,l.y,l.w,l.h,i),e.clip()),e.drawImage(t,l.x+d,l.y+h,r,s),m&&e.restore()}var Eb=new WeakMap,Mb=!1;function O2(e,t,n,a,l,i){if(Mb)return;let o=`${n}|${i}|${Math.round(a.w)}x${Math.round(a.h)}`,u=Eb.get(t);if(!u||u.key!==o){let r=t.cloneNode(!0),s=[t,...t.querySelectorAll("*")],d=[r,...r.querySelectorAll("*")];s.forEach((m,v)=>{let E=getComputedStyle(m),T=d[v];T.removeAttribute("class"),T.style.fill=E.fill,T.style.stroke=E.stroke,T.style.animation="none"}),r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.setAttribute("width",String(a.w)),r.setAttribute("height",String(a.h)),r.style.color=n;let h=new Image;h.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(r))}`,u={key:o,image:h},Eb.set(t,u)}th(u.image,l)&&(Ho(u.image)?e.drawImage(u.image,a.x,a.y,a.w,a.h):Mb=!0)}function Tb(e,t){let n=[];for(let a of e){let l=yl(a," "),i=[];for(;l.length&&/^-?[\d.]+(%|px)$/.test(l[l.length-1]);)i.unshift(l.pop());if(!l.length)continue;let o=l.join(" ").replace(/currentcolor/gi,t);i.length||n.push({color:o,at:null,px:!1});for(let u of i)n.push({color:o,at:parseFloat(u),px:u.endsWith("px")})}return n.length>1?n:null}function Db(e,t){let n=/^url\((['"]?)(.*)\1\)$/.exec(e);if(n)return{kind:"url",src:n[2]};let a=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(e);if(!a)return null;let l=!!a[1],i=yl(a[3],","),o=i[0]??"",u=o.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),r=u===""&&o!=="";if(a[2]==="linear"){let E=Math.PI,T="",B=r;if(/^to\s/.test(u)){let f=/top/.test(u)?"t":/bottom/.test(u)?"b":"",p=/left/.test(u)?"l":/right/.test(u)?"r":"";f&&p?T=f+p:E={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[f||p]??Math.PI,B=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(u)){let f=parseFloat(u);E=u.endsWith("turn")?f*Math.PI*2:u.endsWith("grad")?f*Math.PI/200:u.endsWith("rad")?f:f*Math.PI/180,B=!0}let b=Tb(B?i.slice(1):i,t);return b&&{kind:"linear",repeating:l,stops:b,angle:E,corner:T}}let s=r||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(u),[d="",h="center"]=s?u.split(/\s*\bat\s+/):[],m=d.match(/-?[\d.]+(px|%)/g)??[],v=Tb(s?i.slice(1):i,t);return v&&{kind:"radial",repeating:l,stops:v,circle:/circle/.test(d)||m.length===1,extent:/(closest|farthest)-(side|corner)/.exec(d)?.[0]??"farthest-corner",size:m,at:h}}var js=new Map;function U2(e){let t=e.backgroundImage,n=/currentcolor/i.test(t)?`${t}|${e.color}`:t,a=js.get(n);return a||(js.size>300&&js.clear(),a=yl(t,",").map(l=>Db(l,e.color)),js.set(n,a)),a}function Rb(e){let t=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(e);if(t)return`rgba(${t[1]}, ${t[2]}, ${t[3]}, 0)`;let n=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(e);return n?`${n[1]} / 0)`:e}function Ab(e,t,n,a=1){let l=e.map(d=>d.at===null?null:d.px?d.at/Math.max(t,1e-6):d.at/100);l[0]===null&&(l[0]=0),l[l.length-1]===null&&(l[l.length-1]=1);for(let d=1;d<l.length;d++){if(l[d]===null){let h=d;for(;l[h]===null;)h++;let m=l[d-1],v=Math.max(l[h],m);for(let E=d;E<h;E++)l[E]=m+(v-m)*(E-d+1)/(h-d+1)}l[d]=Math.max(l[d],l[d-1])}let i=[];e.forEach((d,h)=>{let m=l[h],v=e[h-1],E=e[h+1],T=!ar(d.color),B=T&&!!v&&ar(v.color),b=T&&!!E&&ar(E.color);B&&i.push([m,Rb(v.color)]),b&&i.push([m,Rb(E.color)]),!B&&!b&&i.push([m,d.color])});let o=i[0][0],u=i[i.length-1][0],r=u-o;if(n&&r>1e-4){let d=Math.floor(-o/r),h=Math.ceil((a-o)/r)-d;if(h>200)return null;let m=i;i=[];for(let v=d;v<d+h;v++)for(let[E,T]of m)i.push([E+v*r,T]);o+=d*r,u=o+h*r}let s=Math.max(u-o,.02/Math.max(t,1e-6));return{from:o,to:o+s,stops:i.map(([d,h])=>[Math.min(1,Math.max(0,(d-o)/s)),h])}}function _b(e,t,n,a){if(t.kind==="linear"){let E=t.angle;if(t.corner){let H=Math.atan2(a,n);E={tr:H,br:Math.PI-H,bl:Math.PI+H,tl:-H}[t.corner]??H}let T=Math.sin(E),B=Math.cos(E),b=Math.abs(n*T)+Math.abs(a*B),f=Ab(t.stops,b,t.repeating);if(!f)return;let p=H=>n/2+T*b*(H-.5),x=H=>a/2-B*b*(H-.5),S=e.createLinearGradient(p(f.from),x(f.from),p(f.to),x(f.to));for(let[H,z]of f.stops)S.addColorStop(H,z);e.fillStyle=S,e.fillRect(0,0,n,a);return}let[l,i]=eh(t.at,n,a),o=[Math.abs(l),Math.abs(n-l)],u=[Math.abs(i),Math.abs(a-i)],r=t.extent.startsWith("closest")?Math.min:Math.max,s=r(...o),d=r(...u);if(t.size.length?(s=Li(t.size[0],n),d=t.size[1]?Li(t.size[1],a):s):t.circle?s=d=t.extent.endsWith("corner")?Math.hypot(s,d):r(s,d):t.extent.endsWith("corner")&&(s*=Math.SQRT2,d*=Math.SQRT2),s<.01||d<.01)return;let h=Ab(t.stops,s,t.repeating,Math.hypot(Math.max(...o)/s,Math.max(...u)/d));if(!h)return;let m=Math.max(0,s*h.from),v=e.createRadialGradient(0,0,m,0,0,Math.max(s*h.to,m+.001));for(let[E,T]of h.stops)v.addColorStop(E,T);e.save(),e.translate(l,i),e.scale(1,d/s),e.fillStyle=v,e.fillRect(-l,-i*s/d,n,a*s/d),e.restore()}function N2(e,t,n,a,l){let i=U2(t),o=yl(t.backgroundSize,","),u=yl(t.backgroundPosition,","),r=yl(t.backgroundRepeat,",");for(let s=i.length-1;s>=0;s--){let d=i[s];if(!d)continue;let h=null,m=n.w,v=n.h;if(d.kind==="url"){if(h=Lb(d.src),!th(h,l)||!Ho(h))continue;m=h.naturalWidth,v=h.naturalHeight}let E=o[s%o.length]??"auto";if(E==="cover"||E==="contain"){let J=(E==="cover"?Math.max:Math.min)(n.w/m,n.h/v);m*=J,v*=J}else{let[J="auto",Re="auto"]=yl(E," "),Me=m/v;J!=="auto"&&(m=Li(J,n.w)),Re!=="auto"&&(v=Li(Re,n.h)),h&&J!=="auto"&&Re==="auto"&&(v=m/Me),h&&J==="auto"&&Re!=="auto"&&(m=v*Me)}if(!(m>=.5&&v>=.5))continue;let[T,B]=eh(u[s%u.length]??"0% 0%",n.w-m,n.h-v),b=r[s%r.length]??"repeat",[f,p=f]=b.split(" "),x=b!=="repeat-y"&&f!=="no-repeat",S=b!=="repeat-x"&&p!=="no-repeat",H=n.x+T,z=n.y+B,k=x?Math.floor((a.x-H)/m):0,q=x?Math.floor((a.x+a.w-H-.01)/m):0,V=S?Math.floor((a.y-z)/v):0,Se=S?Math.floor((a.y+a.h-z-.01)/v):0;if(!((q-k+1)*(Se-V+1)>400))try{for(let J=V;J<=Se;J++)for(let Re=k;Re<=q;Re++)e.save(),e.translate(H+Re*m,z+J*v),h?e.drawImage(h,0,0,m,v):_b(e,d,m,v),e.restore()}catch{e.restore()}}}function G2(e,t,n,a,l,i,o,u){let r=t.textContent??"",s=r.replace(/\s+/g," ").trim();if(!s)return;u.selectNodeContents(t);let d=[...u.getClientRects()].filter(p=>p.width>.5);if(!d.some(o))return;let h=n.textTransform;h==="uppercase"?s=s.toLocaleUpperCase(i):h==="lowercase"?s=s.toLocaleLowerCase(i):h==="capitalize"&&(s=s.replace(/(^|\s)(\S)/g,(p,x,S)=>x+S.toUpperCase()));let m=n.direction==="rtl";e.font=`${n.fontStyle} ${n.fontWeight} ${n.fontSize} ${n.fontFamily}`,"letterSpacing"in e&&(e.letterSpacing=n.letterSpacing==="normal"?"0px":n.letterSpacing),e.direction=m?"rtl":"ltr",e.textAlign="left",e.fillStyle=n.color,e.textBaseline="alphabetic";let v=e.measureText("Hgİş"),E=v.fontBoundingBoxAscent,T=v.fontBoundingBoxDescent,B=e.measureText(" ").width,b=s.split(" "),f=0;d.forEach((p,x)=>{let S="";if(x===d.length-1)S=b.slice(f).join(" ");else for(;f<b.length;){let k=S?`${S} ${b[f]}`:b[f];if(S&&e.measureText(k).width>p.width+1)break;S=k,f++}if(!S||!o(p))return;let H=x===0&&!m&&/^\s/.test(r)&&p.width-e.measureText(S).width>B*.5?B:0,z=p.top-l+(p.height-(E+T))/2+E;e.fillText(S,p.left-a+H,z)})}var Ga;function k2(e,t,n,a){let l=e.getTransform(),i=l.a,o=l.d,u=Math.max(0,Math.floor(t.x*i+l.e)),r=Math.max(0,Math.floor(t.y*o+l.f)),s=Math.min(e.canvas.width,Math.ceil((t.x+t.w)*i+l.e))-u,d=Math.min(e.canvas.height,Math.ceil((t.y+t.h)*o+l.f))-r;if(s<1||d<1)return;let h=Math.ceil(a*i*3);Ga??(Ga=document.createElement("canvas")),Ga.width=s+2*h,Ga.height=d+2*h;let m=Ga.getContext("2d");m&&(m.imageSmoothingEnabled=!1,m.drawImage(e.canvas,u,r,s,d,h,h,s,d),m.drawImage(Ga,h,h,1,d,0,h,h,d),m.drawImage(Ga,h+s-1,h,1,d,h+s,h,h,d),m.drawImage(Ga,0,h,s+2*h,1,0,0,s+2*h,h),m.drawImage(Ga,0,h+d-1,s+2*h,1,0,h+d,s+2*h,h),e.save(),e.beginPath(),e.roundRect(t.x,t.y,t.w,t.h,n),e.clip(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.clearRect(u,r,s,d),e.filter=`blur(${a*i}px)`,e.drawImage(Ga,u-h,r-h),e.restore())}function H2(e,t){let n=e.maskImage||e.webkitMaskImage;if(!n||n==="none"||!n.includes("gradient(")||yl(n,",").length!==1)return null;let a=e.maskSize||"auto",l=e.maskPosition||"0% 0%";if(a!=="auto"&&a!=="auto auto"||!/^(0%|0px) (0%|0px)$/.test(l))return null;let o=/gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/.test(n)?t.w:t.h,u=n.replace(/calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g,(s,d,h,m)=>`${o*Number(d)/100+(h==="-"?-1:1)*Number(m)}px`);if(u.includes("calc("))return null;let r=Db(u,e.color);return r&&r.kind!=="url"?r:null}var Pd=[],nr=0;function X2(e,t,n,a){let l=e.getTransform(),i=Math.max(0,Math.floor(t.x*l.a+l.e)),o=Math.max(0,Math.floor(t.y*l.d+l.f)),u=Math.min(e.canvas.width,Math.ceil((t.x+t.w)*l.a+l.e))-i,r=Math.min(e.canvas.height,Math.ceil((t.y+t.h)*l.d+l.f))-o;if(u<1||r<1)return;let s=Pd[nr]??(Pd[nr]=[document.createElement("canvas"),document.createElement("canvas")]),d=s.map(v=>(v.width=u,v.height=r,v.getContext("2d"))),[h,m]=d;if(!h||!m)return void a();h.drawImage(e.canvas,i,o,u,r,0,0,u,r),e.save(),e.beginPath(),e.rect(t.x,t.y,t.w,t.h),e.clip(),nr++;try{a()}finally{nr--,e.restore()}m.drawImage(e.canvas,i,o,u,r,0,0,u,r);try{for(let[v,E]of[[h,"destination-out"],[m,"destination-in"]])v.globalCompositeOperation=E,v.setTransform(l.a,0,0,l.d,l.e-i+t.x*l.a,l.f-o+t.y*l.d),_b(v,n,t.w,t.h),v.setTransform(1,0,0,1,0,0),v.globalCompositeOperation="source-over"}catch{return}e.save(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.filter="none",e.clearRect(i,o,u,r),e.drawImage(s[0],i,o),e.globalCompositeOperation="lighter",e.drawImage(s[1],i,o),e.restore()}function q2(e,t){let n=e.position!=="static",a=(n||t)&&e.zIndex!=="auto"&&parseInt(e.zIndex,10)||0;return a?[a<0?0:3,a]:[n||e.opacity!=="1"||e.transform!=="none"||e.filter!=="none"||e.isolation==="isolate"||(e.backdropFilter||"none")!=="none"?2:1,0]}function F2(e,t){if(!e||e==="none")return null;let n=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(e);if(n){let T=new Path2D;return T.addPath(new Path2D(n[1]),new DOMMatrix().translate(t.x,t.y)),T}let a=/^inset\((.*)\)$/s.exec(e);if(!a)return null;let[l,i=""]=a[1].split(/\s+round\s+/),o=(T,B)=>T.endsWith("%")?parseFloat(T)/100*B:parseFloat(T)||0,u=l.trim().split(/\s+/),r=o(u[0],t.h),s=o(u[1]??u[0],t.w),d=o(u[2]??u[0],t.h),h=o(u[3]??u[1]??u[0],t.w),m=Math.max(0,t.w-h-s),v=Math.max(0,t.h-r-d),E=new Path2D;return E.roundRect(t.x+h,t.y+r,m,v,Math.min(i?o(i.trim().split(/\s+/)[0],Math.min(m,v)):0,m/2,v/2)),E}var Y2=["Top","Right","Bottom","Left"],ko=(e,t)=>[2*e[0]-t[0],2*e[1]-t[1]],Cb=e=>e.width<=0||e.height<=0||e.width<=1&&e.height<=1,Id;function V2(e){if(Id?.of===e)return Id.is;let t;try{t=Intl.getCanonicalLocales(e)[0]}catch{}return Id={of:e,is:t},t}function xl(e,t,n){let{origin:a,region:l,pinnedIn:i,skip:o,onStale:u,cacheKey:r=document.documentElement.className,found:s}=n,d=a.left,h=a.top,m=[],v=f=>!l||f.right>l.left&&f.left<l.right&&f.bottom>l.top&&f.top<l.bottom,E=V2(document.documentElement.lang),T=document.createRange(),B=(f,p,x=!1,S=getComputedStyle(f),H)=>{if(o?.(f)||S.display==="none"||S.visibility==="hidden")return;let z=p*Number(S.opacity);if(z<.01)return;if(!x&&f!==t&&(S.position==="fixed"||S.position==="sticky")){m.push({element:f,opacity:p}),s?.pinned.push(f);return}let k=()=>{let J=/flex|grid/.test(S.display),Re=[];if(S.contentVisibility==="hidden")return;let Me=f instanceof HTMLDetailsElement&&!f.open?f.querySelector(":scope > summary"):void 0;for(let ie of f.childNodes){if(Me!==void 0&&ie!==Me)continue;if(!(ie instanceof Element)){Re.push({node:ie,childStyle:null,layer:1,z:0});continue}let ee=getComputedStyle(ie),ce;if(ee.position!=="fixed"&&ee.position!=="sticky"&&ee.display!=="contents"&&(ce=ie.getBoundingClientRect(),Cb(ce)||!v(ce)))continue;let[Ne,we]=q2(ee,J);Re.push({node:ie,childStyle:ee,layer:Ne,z:we,rect:ce})}Re.sort((ie,ee)=>ie.layer-ee.layer||ie.z-ee.z);for(let{node:ie,childStyle:ee,rect:ce}of Re)ee?B(ie,z,!1,ee,ce):ie.nodeType===Node.TEXT_NODE&&(e.globalAlpha=z,G2(e,ie,S,d,h,E,v,T))};if(S.display==="contents"){k();return}let q=H??f.getBoundingClientRect();if(Cb(q)||!v(q))return;if(s){if(x)s.touched=!0;else if(!s.loose){let J=f.style;s.loose=S.animationName!=="none"||S.backgroundImage!=="none"&&S.backgroundAttachment.includes("fixed")||!!J&&!!(J.transform||J.translate||J.rotate||J.scale)}}let V={x:q.left-d,y:q.top-h,w:q.width,h:q.height},Se=F2(S.clipPath,V);Se&&(e.save(),e.clip(Se));try{let J=H2(S,V);J?X2(e,V,J,()=>b(f,S,q,V,z,k)):b(f,S,q,V,z,k)}finally{Se&&e.restore()}},b=(f,p,x,S,H,z)=>{let k=D2(p,x.width,x.height),q=/blur\(([\d.]+)px\)/.exec(p.backdropFilter);q&&k2(e,S,k,Number(q[1])),e.globalAlpha=H;let V=p.backgroundClip!=="text";if(V&&ar(p.backgroundColor)&&(e.beginPath(),e.roundRect(S.x,S.y,S.w,S.h,k),e.fillStyle=p.backgroundColor,e.fill()),V&&p.backgroundImage!=="none"){let J={...S};l&&(J.x=Math.max(S.x,l.left-d),J.y=Math.max(S.y,l.top-h),J.w=Math.min(S.x+S.w,l.right-d)-J.x,J.h=Math.min(S.y+S.h,l.bottom-h)-J.y);let Re=p.backgroundAttachment.includes("fixed")?{x:-d,y:-h,w:innerWidth,h:innerHeight}:S;e.save(),e.beginPath(),e.roundRect(S.x,S.y,S.w,S.h,k),e.clip(),N2(e,p,Re,J,u),e.restore()}if(p.borderWidth!=="0px"){let J=Y2.map(ge=>({width:parseFloat(p[`border${ge}Width`])||0,line:p[`border${ge}Style`],color:p[`border${ge}Color`]})),[Re,Me,ie,ee]=J.map(ge=>ge.width),ce=J.every(ge=>ge.width===Re&&ge.line===J[0].line&&ge.color===J[0].color),Ne=[[S.x,S.y],[S.x+S.w,S.y],[S.x+S.w,S.y+S.h],[S.x,S.y+S.h]],we=[[S.x+ee,S.y+Re],[S.x+S.w-Me,S.y+Re],[S.x+S.w-Me,S.y+S.h-ie],[S.x+ee,S.y+S.h-ie]];J.forEach(({width:ge,line:it,color:K},P)=>{if(!(!(ge>0)||it==="none"||!ar(K)||ce&&P>0)){if(e.save(),e.beginPath(),ce)e.roundRect(S.x+ge/2,S.y+ge/2,S.w-ge,S.h-ge,_2(k,ge/2));else{let[ve,ye,Ee,ue]=[Ne[P],Ne[(P+1)%4],we[(P+1)%4],we[P]];zb(k)&&(e.roundRect(S.x,S.y,S.w,S.h,k),e.clip(),e.beginPath());for(let[Ge,Ve]of[ko(ve,ue),ko(ye,Ee),ko(Ee,ye),ko(ue,ve)])e.lineTo(Ge,Ve);e.clip(),e.beginPath();let De=[(ve[0]+ue[0])/2,(ve[1]+ue[1])/2],me=[(ye[0]+Ee[0])/2,(ye[1]+Ee[1])/2];e.moveTo(...ko(De,me)),e.lineTo(...ko(me,De))}e.lineWidth=ge,e.strokeStyle=K,e.setLineDash(it==="dashed"?[4,3]:[]),e.stroke(),e.restore()}})}if(f instanceof SVGSVGElement){O2(e,f,p.color,S,u,r);return}if(f instanceof HTMLCanvasElement){f.width&&f.height&&Ho(f)&&e.drawImage(f,S.x,S.y,S.w,S.h);return}if(f instanceof HTMLImageElement){let J=f.currentSrc||f.src;if(!J)return;let Re=f.complete&&f.naturalWidth&&Ho(f,J)?f:Lb(J);th(Re,u)&&Ho(Re,J)&&wb(e,Re,Re.naturalWidth,Re.naturalHeight,S,k,p);return}if(f instanceof HTMLVideoElement){f.readyState>=2&&f.videoWidth&&Ho(f,f.currentSrc)&&wb(e,f,f.videoWidth,f.videoHeight,S,k,p);return}let Se=f!==t&&p.overflow!=="visible"&&f!==document.body&&f!==document.documentElement;Se&&(e.save(),e.beginPath(),e.roundRect(S.x,S.y,S.w,S.h,k),e.clip()),z(),Se&&e.restore()};B(t,1);for(let f=0;f<m.length;f++){if(i){let p=m[f].element.getBoundingClientRect();if(!(p.right>i.left&&p.left<i.right&&p.bottom>i.top&&p.top<i.bottom))continue}B(m[f].element,m[f].opacity,!0)}e.globalAlpha=1}function lr(e,t,n,a,l){xl(e,t,{...l,origin:n,region:{left:n.left-a,top:n.top-a,right:n.left+n.width+a,bottom:n.top+n.height+a}})}var Xo=Fn(si(),1);function pt(e,t,{omega:n,zeta:a},l){let i=e.x-t;if(a>.9995){let r=e.v+n*i,s=Math.exp(-n*l);e.x=t+(i+r*l)*s,e.v=(e.v-n*r*l)*s}else{let r=n*Math.sqrt(1-a*a),s=(e.v+a*n*i)/r,d=Math.exp(-a*n*l),h=Math.cos(r*l),m=Math.sin(r*l),v=(i*h+s*m)*d;e.x=t+v,e.v=d*r*(s*h-i*m)-a*n*v}let o=Math.max(1,Math.abs(t)),u=Math.abs(e.x-t)<5e-4*o&&Math.abs(e.v)<.005*o;return u&&(e.x=t,e.v=0),!u}var ir={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},Ye={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},ah={...ir,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},j2={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},Bb={...ir,stack:3.5,hold:.5},QS={...ah,stack:Bb.stack,hold:Bb.hold},gn={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},ha={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},Rt={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},ka={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Nb(e){return ka.on?Math.min(Math.max(ka.reach*e,ka.reachMin),Math.max(ka.reachMin,ka.reachMax)):0}var nh=new WeakSet;var Gb=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function Ob(e,t,n=.55){return t>0?Math.sign(e)*t*(1-1/(Math.abs(e)*n/t+1)):0}var Je=(e,t,n)=>e+(t-e)*n,Y=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),li=(e,t,n)=>{let a=Y((n-e)/(t-e));return a*a*(3-2*a)},lh=(e,t,n)=>[Je(e[0],t[0],n),Je(e[1],t[1],n),Je(e[2],t[2],n)];var Q2=e=>!!e&&e!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function Sl(e){for(let t=e;t;t=t.parentElement){let n=getComputedStyle(t).backgroundColor;if(Q2(n))return n}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var kb=120,Ub=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],W2=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,K2=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,Z2=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function $2(){if(window.ktuWebGL2?.available===!1)return null;let e=document.createElement("canvas"),t=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return null;let n=(c,g)=>{let w=t.createShader(c);return w?(t.shaderSource(w,g),t.compileShader(w),w):null},a=n(t.VERTEX_SHADER,W2),l=n(t.FRAGMENT_SHADER,Z2),i=t.createProgram();if(!a||!l||!i)return null;if(t.attachShader(i,a),t.attachShader(i,l),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS)){for(let c of[a,l])t.getShaderParameter(c,t.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",t.getShaderInfoLog(c));return null}t.useProgram(i),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let o=t.getAttribLocation(i,"a");t.enableVertexAttribArray(o),t.vertexAttribPointer(o,2,t.FLOAT,!1,0,0);let u=()=>{let c=document.createElement("canvas");return{canvas:c,ctx:c.getContext("2d")}},r=c=>{t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,c?t.LINEAR_MIPMAP_LINEAR:t.LINEAR)},s=c=>{let g=t.createTexture();return t.bindTexture(t.TEXTURE_2D,g),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),r(c),c&&t.generateMipmap(t.TEXTURE_2D),g},d=u(),h=(c,g,w,M)=>c.tex&&c.w===g&&c.h===w?(t.bindTexture(t.TEXTURE_2D,c.tex),!1):(c.tex&&t.deleteTexture(c.tex),c.tex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,c.tex),r(M),t.texStorage2D(t.TEXTURE_2D,M?Math.floor(Math.log2(Math.max(g,w)))+1:1,t.RGBA8,g,w),c.w=g,c.h=w,!0),m=(c,g,w,M)=>{let D=g.width,A=g.height;if(h(c,D,A,w)&&(M=null),M&&d.ctx){let y=Math.min(D,Math.max(d.canvas.width,M.w)),j=Math.min(A,Math.max(d.canvas.height,M.h));(d.canvas.width!==y||d.canvas.height!==j)&&(d.canvas.width=y,d.canvas.height=j),M={x:Math.min(M.x,D-y),y:Math.min(M.y,A-j),w:y,h:j};let R=d.ctx;R.globalCompositeOperation="copy",R.imageSmoothingEnabled=!1,R.drawImage(g,M.x,M.y,M.w,M.h,0,0,M.w,M.h),t.texSubImage2D(t.TEXTURE_2D,0,M.x,A-M.y-M.h,t.RGBA,t.UNSIGNED_BYTE,d.canvas)}else M=null,t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,g);return w&&t.generateMipmap(t.TEXTURE_2D),M??null},v=u(),E=u();if(!v.ctx||!E.ctx)return null;let T=12,B=new Map,b=0,f=(c,g)=>{let w=u();return w.canvas.width=c,w.canvas.height=g,w},p=(c,g,w,M)=>{let D=`${c}x${g}|${w}x${M}`,A=B.get(D);if(!A){if(B.size>=T){let y="",j=1/0;for(let[O,F]of B)F.used<j&&([y,j]=[O,F.used]);let R=B.get(y);for(let O of R?[R.back,R.front]:[])O&&(O.canvas.width=O.canvas.height=0);B.delete(y)}B.set(D,A={back:f(c,g),front:null,used:0})}return w&&!A.front&&(A.front=f(w,M)),A.used=++b,A},x={most:2},S=(c,g)=>{let w=c.refraction;if(!w||c.blob?.material||Y(w.blurMix??1)<1)return 0;let M=Math.max(0,w.blur??0)*Math.min(1,Math.max(.05,c.tune?.frostEdge??1))*g;return M>0?Y(Math.floor(Math.log2(M*.8)-.5),0,x.most):0},H=new Map,z=u();if(!z.ctx)return null;let k=[],q=new Map,V=.5,Se=new Set,J=.25,Re=2,Me=document.createElement("canvas"),ie=Me.getContext("2d",{willReadFrequently:!0}),ee=c=>{if(!ie)return null;let g=Math.max(1,Math.round(c.width*J)),w=Math.max(1,Math.round(c.height*J));return(Me.width<g||Me.height<w)&&(Me.width=Math.max(Me.width,g),Me.height=Math.max(Me.height,w)),ie.globalCompositeOperation="copy",ie.imageSmoothingQuality="high",ie.drawImage(c,0,0,c.width,c.height,0,0,g,w),ie.getImageData(0,0,g,w).data},ce=(c,g)=>{if(c.length!==g.length)return!0;for(let w=0;w<c.length;w++)if(Math.abs(c[w]-g[w])>Re)return!0;return!1},Ne,we=()=>{if(Ne!==void 0)return Ne;Ne=null;let c=n(t.FRAGMENT_SHADER,K2),g=t.createProgram(),w=t.createFramebuffer();return!c||!g||!w||(t.attachShader(g,a),t.attachShader(g,c),t.bindAttribLocation(g,o,"a"),t.linkProgram(g),!t.getProgramParameter(g,t.LINK_STATUS))?null:(t.useProgram(g),t.uniform1i(t.getUniformLocation(g,"uWas"),4),t.uniform1i(t.getUniformLocation(g,"uNext"),5),t.useProgram(i),Ne={program:g,at:t.getUniformLocation(g,"uMix"),fbo:w,sure:!1})},ge=c=>{[c.pic,c.next]=[c.next,c.pic],c.since=0},it=(c,g,w,M)=>{let D=we();if(!D)return ge(c);if(t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,c.was.tex),t.activeTexture(t.TEXTURE5),t.bindTexture(t.TEXTURE_2D,c.next.tex),t.activeTexture(t.TEXTURE2),h(c.pic,c.w,c.h,!0),t.bindFramebuffer(t.FRAMEBUFFER,D.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,c.pic.tex,0),!D.sure&&(D.sure=!0,t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))return t.bindFramebuffer(t.FRAMEBUFFER,null),Ne=null,ge(c);t.viewport(0,0,c.w,c.h),t.useProgram(D.program),t.uniform4f(D.at,c.dx,c.dy,g,0),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.useProgram(i),t.viewport(0,0,w,M),t.generateMipmap(t.TEXTURE_2D)},K=400,P=2e3,ve=!1,ye=!1,Ee={back:s(!0),front:s(!1)};t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,Ee.front),t.activeTexture(t.TEXTURE0);let ue=120,De={reach:48,after:600};t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.uniform1i(t.getUniformLocation(i,"uBack"),0),t.uniform1i(t.getUniformLocation(i,"uFront"),1),t.uniform1i(t.getUniformLocation(i,"uAround"),2);let me={area:15e4,sigma:5,texel:2.5,most:3};t.uniform1i(t.getUniformLocation(i,"uFrostPic"),3);let Ge=t.getUniformLocation(i,"uFrostPass"),Ve=0,Ae={tex:null,fbo:null,w:0,h:0,broken:!1},At=(c,g)=>{if(Ae.broken)return!1;if(Ae.tex&&Ae.w>=c&&Ae.h>=g)return!0;let w=Math.max(Ae.w,c),M=Math.max(Ae.h,g);return Ae.tex&&t.deleteTexture(Ae.tex),Ae.tex=t.createTexture(),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,Ae.tex),r(!1),t.texStorage2D(t.TEXTURE_2D,1,t.RGBA8,w,M),Ae.fbo??(Ae.fbo=t.createFramebuffer()),t.bindFramebuffer(t.FRAMEBUFFER,Ae.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Ae.tex,0),Ae.broken=t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE,t.bindFramebuffer(t.FRAMEBUFFER,null),Ae.w=w,Ae.h=M,!Ae.broken},zt=new Map,en=c=>(zt.has(c)||zt.set(c,t.getUniformLocation(i,c)),zt.get(c)??null),Ct=[],Kt=[],rt=[],X=(c,g,w,M,D)=>{Kt.push(c),rt.push(w===void 0?1:M===void 0?2:D===void 0?3:4),Ct.push(g,w??0,M??0,D??0)},yn=new Map,_e=()=>{for(let c=0;c<Kt.length;c++){let g=c*4,w=Ct[g],M=Ct[g+1],D=Ct[g+2],A=Ct[g+3],y=yn.get(Kt[c]);if(y&&y[0]===w&&y[1]===M&&y[2]===D&&y[3]===A)continue;y?[y[0],y[1],y[2],y[3]]=[w,M,D,A]:yn.set(Kt[c],y=[w,M,D,A]);let j=en(Kt[c]);rt[c]===1?t.uniform1f(j,w):rt[c]===2?t.uniform2f(j,w,M):rt[c]===3?t.uniform3f(j,w,M,D):t.uniform4f(j,w,M,D,A)}},xn=new WeakMap,st=new Set,Ke=window.matchMedia("(prefers-reduced-motion: reduce)"),ze=!1,dt=document.createElement("canvas");dt.width=dt.height=1;let je=dt.getContext("2d",{willReadFrequently:!0}),tn=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,G=new Map,I=c=>{if(!je)return[1,1,1,1];let g=tn.test(c)&&!/currentcolor/i.test(c),w=g?G.get(c):void 0;if(w)return[w[0],w[1],w[2],w[3]];let M=document.createElement("span");M.style.color=c,document.body.appendChild(M);let D=getComputedStyle(M).color;M.remove(),je.clearRect(0,0,1,1),je.fillStyle=D,je.fillRect(0,0,1,1);let[A,y,j,R]=je.getImageData(0,0,1,1).data;return g&&(G.size>400&&G.clear(),G.set(c,[A/255,y/255,j/255,R/255])),[A/255,y/255,j/255,R/255]},L={x:0,y:0,active:!1,moved:!1,mix:0},Q={x:0,y:0,over:null,id:-1},re=new Map,$e=!1,oe=c=>c.canvas.parentElement,gt=c=>!!c.blob&&Math.abs(Q.x-(c.sx-c.bodyX+c.blob.x))<=c.blob.hx&&Math.abs(Q.y-(c.sy+c.blob.y))<=c.blob.hy,wt=(c,g)=>{if((Math.abs(Q.x-g.sx)>g.hx||Math.abs(Q.y-g.sy)>g.hy)&&!gt(g))return!1;if(g.free)return!0;let w=oe(c);return!!w&&Q.over instanceof Node&&w.contains(Q.over)&&!w.matches(':disabled, [data-disabled], [aria-disabled="true"]')},U=c=>{let g=oe(c);for(let[w,M]of re){let D=oe(w);if(w!==c&&!M.free&&w.visible&&g&&D&&D!==g&&g.contains(D)&&wt(w,M))return!1}return!0},ne=(c,g,w)=>{let M=re.get(c);if(!M)return!1;let D=M.press||M.key,A=gn.on&&D?gn.press:0;if(w){let y=M.glow.x!==A;return M.glow.x=A,M.glow.v=0,y}return pt(M.glow,A,D?{omega:2*Math.PI/Math.max(gn.rise,.01),zeta:Y(1-gn.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(gn.fade,.01),zeta:1},g)},se=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",de=new Map,pe=(c,g=!1)=>{if(g)return{...pe(c),...j2};if(c<=0)return ir;if(c>=1)return ah;let w={...ir};for(let M of Object.keys(w))w[M]=Je(ir[M],ah[M],c);return w},Be=(c,g,w,M,D,A=!1,y=!1)=>{let j=oe(c);if(!j)return null;let R=de.get(c);R||de.set(c,R={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let O=j.getBoundingClientRect();R.glow.x<.08&&(R.spread.x=R.spread.v=0),R.x=g===void 0?0:Y(g-(O.left+O.width/2),-O.width/2,O.width/2),R.y=w===void 0?0:Y(w-(O.top+O.height/2),-O.height/2,O.height/2),R.choice=!!M,R.halo=A,R.brief=y,R.height=(M??D??j).offsetHeight,R.small=M?0:1-li(2,2.4,(D??j).offsetWidth/Math.max(R.height,1));let F=pe(R.small,R.brief);return R.level=Math.min(Math.max(R.glow.x,0)+(M?F.select:1),F.stack),R.hold=F.hold,ct(),R},ae=(c,g,w)=>{let M=de.get(c);if(!M)return!1;if(w){let O=M.glow.x!==0;return M.glow.x=M.glow.v=M.spread.x=M.spread.v=M.hold=0,O}let D=M.by!==-1||M.key||M.hold>0,A=M.hold>0;M.hold=Math.max(0,M.hold-g);let y=pe(M.small,M.brief),j=pt(M.glow,D?M.level:0,{omega:D?y.riseSpeed:y.fadeSpeed,zeta:1},g),R=pt(M.spread,D||M.glow.x>.004?1:0,{omega:y.spreadSpeed,zeta:1},g);return A||j||R&&M.glow.x>.004},te=c=>{let g=de.get(c);if(!g||g.glow.x<=.004)return;let w=pe(g.small,g.brief),M=Math.max(.5,c.grow??1),D=Y(g.spread.x),A=g.choice?w.selectReach+w.selectSpread*D:w.reach+w.spread*D;return{x:g.x/M,y:g.y/M,r:g.height*A,amount:Math.max(0,g.glow.x)*w.amount,blob:1,halo:g.halo?{around:"body",amount:w.halo}:void 0}},fe=new Map,Ze=c=>{let g=fe.get(c);return g||fe.set(c,g={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),g},kt=(c,g)=>{let w=c.getBoundingClientRect();return{x:w.left+w.width/2-g.x.x,y:w.top+w.height/2-g.y.x}},Xn=(c,g)=>{g.by=null,c.held=!1},zn=(c,g,w)=>{let M=fe.get(c);if(!M&&c.grow===void 0)return!1;let D=oe(c);if(!D)return!1;let A=M??Ze(c);A.by&&(c.pull!==!0||!Rt.on)&&Xn(c,A);let y=1,j=1,R=!1;if(w)A.x.x=A.x.v=A.y.x=A.y.v=A.driftX=A.driftY=0;else if(A.by||A.x.x!==0||A.y.x!==0||A.x.v!==0||A.y.v!==0||A.driftX!==0||A.driftY!==0){let Xe=Math.max(D.offsetWidth,1),Te=Math.max(D.offsetHeight,1),ke=Math.max(Xe,Te),Qe=ke<=Rt.smallUntil,Pe=0,We=0,he=A.by;if(he){let Et=kt(D,A),qn=Qe?he.nowX-he.x-(Et.x-he.cx):he.nowX-Y(he.nowX,Et.x-Xe/2,Et.x+Xe/2),Qa=Qe?he.nowY-he.y-(Et.y-he.cy):he.nowY-Y(he.nowY,Et.y-Te/2,Et.y+Te/2),En=Qe?Rt.smallReach+Rt.smallReachPerPx*ke:Math.min(Rt.reachMax,Rt.reach+Rt.reachPerPx*ke);Pe=Ob(qn,En,Rt.resistance),We=Ob(Qa,En,Rt.resistance),g>0&&(A.driftX+=((Et.x-he.lastX)/g-A.driftX)*Math.min(1,g*Rt.driftIn),A.driftY+=((Et.y-he.lastY)/g-A.driftY)*Math.min(1,g*Rt.driftIn)),he.lastX=Et.x,he.lastY=Et.y}else A.driftX=Math.abs(A.driftX)<1?0:A.driftX*Math.exp(-g*Rt.driftOut),A.driftY=Math.abs(A.driftY)<1?0:A.driftY*Math.exp(-g*Rt.driftOut);let Lt=he?{omega:2*Math.PI/(Rt.follow+Rt.followPerPx*he.size),zeta:1}:{omega:2*Math.PI/Rt.release,zeta:1-Rt.releaseBounce},Ln=pt(A.x,Pe,Lt,g),ta=pt(A.y,We,Lt,g),Aa=Qe?Rt.smallStretchMax:Rt.stretchMax,Ot=(Et,qn,Qa)=>Math.min(Aa,Rt.stretch*Math.abs(Et.x)/qn+Rt.stretchPerSpeed*Math.abs(Et.v)+Rt.stretchPerDrift*Math.abs(Qa)),wn=Ot(A.x,Xe,A.driftX),va=Ot(A.y,Te,A.driftY);y=(1+wn)/Math.sqrt(1+va),j=(1+va)/Math.sqrt(1+wn),R=!!he||Ln||ta||A.driftX!==0||A.driftY!==0}let O=Math.abs(A.x.x)>.01||Math.abs(A.y.x)>.01,F=`${A.x.x.toFixed(3)}px`,Z=`${A.y.x.toFixed(3)}px`,C=O?A.own?`calc(${A.own[0]} + ${F}) calc(${A.own[1]??"0px"} + ${Z})`:`${F} ${Z}`:"",$=c.grow??1,le=Math.abs(y-1)<1e-4&&Math.abs(j-1)<1e-4,W=le?$===1?"":$.toFixed(4):`${($*y).toFixed(5)} ${($*j).toFixed(5)}`;(C!==A.moved||W!==A.scaled)&&(R=!0),C!==A.moved&&(D.style.translate=A.moved=C),W!==A.scaled&&(D.style.scale=A.scaled=W);let be=c.pulled??(c.pulled={x:0,y:0,sx:1,sy:1});return be.x=O?A.x.x:0,be.y=O?A.y.x:0,be.sx=le?1:y,be.sy=le?1:j,R},cn=c=>{let g=L.x-c.screenX,w=L.y-c.screenY,M=Math.hypot(g,w),D=c.cursorLight?L.mix:0;return{aim:D>0&&M>.5?Math.round(Math.atan2(w,g)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:D}},Tl=(c,g)=>{let w=gn.on&&g.pointerLight!==!1?Y(c.glow.x):0;if(w<=0)return null;let M=.2126*g.surface[0]+.7152*g.surface[1]+.0722*g.surface[2],D=c.onBlob&&c.blob?Math.max(c.blob.hx,c.blob.hy):Math.max(g.hx,g.hy),A=Y(gn.size*2*D,gn.sizeMin,Math.max(gn.sizeMin,gn.sizeMax));return[c.x,c.y,A,w*Y(Je(gn.strengthDark,gn.strength,li(.25,.6,M)))]},ba=4,Ra=Array.from({length:ba},(c,g)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(w=>`${w}[${g}]`)),Ko=Array.from({length:ba},(c,g)=>`uNearPair[${g}]`),fn=Ra[0].length*4+2,ea=c=>c.refraction?c.strength*Math.max(0,c.tune?.mirror??1)*Y((1-c.refraction.frost)/.4):0,Ni=c=>{let g=c.reflection?Y(c.reflection.height*Ye.reach,Ye.reachMin,Math.max(Ye.reachMin,Ye.reachMax)):0;return{deep:Math.max(.01,Ye.depth)*Math.max(1,Math.min(c.hx,c.hy,g||1/0)),reach:ea(c)>0&&c.reflection?g:0,soft:Math.max(0,Ye.soft)*g}},Zt=new Map,Rl=new Set,Ha=!1,oi=(c,g)=>{let w=oe(c);if(!w||!g||g.width<2||g.height<2)return null;let M=g.scale&&g.scale>0?g.scale:1,D=Math.max(0,Math.min(g.radius,g.hx-.5,g.hy-.5)),A=g.refraction?(g.band??0)*g.unit:0;return{v:c,m:g,host:w,g:M,sx:g.screenX,sy:g.screenY,x:g.screenX+g.bodyX*M,y:g.screenY,hx:Math.max(g.hx,.5*g.unit)*M,hy:Math.max(g.hy,.5*g.unit)*M,r:D*M,fr:Math.min(Math.max(D,A),Math.max(0,Math.min(g.hx,g.hy)-.5))*M,rest:kb*g.unit*M,du:g.unit*M}},Al=c=>Number.parseInt(getComputedStyle(c).zIndex)||0,cr=(c,g,w,M,D)=>{let A=1/c.du,y=g.m,j=y.refraction,R=y.border?Math.max(0,y.borderWidth??1):0,O=y.border??y.color;D.push((g.x-c.sx)*A,(g.y-c.sy)*A,g.hx*A,g.hy*A),D.push(g.r*A,g.fr*A,Math.max(w*A,.001),Math.max(y.bevel,2)*g.du*A),D.push(y.color[0],y.color[1],y.color[2],j?Y(j.frost):0),D.push(O[0],O[1],O[2],R>0?Y(y.borderAlpha??1):0),D.push((j?.refract??0)*g.du*A,j?1:0,R*g.g*A,cn(y).aim),D.push(y.shadow*y.strength,y.shadowSoftness*g.du*A,y.shadowOffset*g.du*A,g.du*A);let F=Ni(y),Z=ea(c.m);D.push(F.deep*g.g*A,F.reach*g.g*A,F.soft*g.g*A,Z>0?ea(y)/Z:0);let C=y.glow??te(g.v);C?D.push((g.sx+C.x*g.g-c.sx)*A,(g.sy+C.y*g.g-c.sy)*A,C.r*g.g*A,Math.max(0,C.amount)):D.push(0,0,1,0);let $=re.get(g.v),le=$?Tl($,y):null;le?D.push((g.sx+le[0]*g.g-c.sx)*A,(g.sy+le[1]*g.g-c.sy)*A,le[2]*g.g*A,le[3]):D.push(0,0,1,0);let[W,be]=[Al(c.host),Al(g.host)];D.push((W!==be?be>W:c.host.compareDocumentPosition(g.host)&Node.DOCUMENT_POSITION_FOLLOWING)?1:0,M)},fr=c=>{let g=[],w=new Set;for(let y of st){if(y.button!==!0||!y.visible)continue;w.add(y);let j=c.get(y);j===void 0&&c.set(y,j=y.lens(!1));let R=oi(y,j);R&&g.push(R)}Rl=w;let M=new Set,D=new Set,A=new Set;for(let y of g){let j=[];for(let C of g){if(C===y||y.host.contains(C.host)||C.host.contains(y.host))continue;let $=Nb(Math.min(y.rest,C.rest));if($<=0)continue;let le=Math.max(Math.abs(C.x-y.x)-y.hx-C.hx,Math.abs(C.y-y.y)-y.hy-C.hy),W=$*(1-li(.5,1,le/$));W>.05&&j.push({b:C,gap:le,k:W,join:(1-li($/4,$/2,le))*Y(ka.light)})}j.sort((C,$)=>C.gap-$.gap);let R=[],O=[];for(let{b:C,k:$,join:le}of j.slice(0,ba))cr(y,C,$,le,R),O.push(C.host);let F=Zt.get(y.v);((F?.length??0)!==R.length||R.some((C,$)=>C!==F[$]))&&M.add(y.v),R.length?(Zt.set(y.v,R),A.add(y.v)):Zt.delete(y.v);let Z=y.v.near??[];(Z.length!==O.length||O.some(C=>!Z.includes(C)))&&(y.v.near=O.length?O:void 0,D.add(y.v))}for(let y of[...Zt.keys()])A.has(y)||(Zt.delete(y),M.add(y));return{changed:M,regrouped:D}},Gi={grain:32,most:.85},ki=(c,g,w,M,D,A)=>{let y=g.refraction;if(!y?.part||A||(y.blur??0)>0||(y.radial??0)>0||y.bezel&&y.bezel.depth>0||y.magnify<=-1||g.blob||g.droplet&&g.droplet.r>0||g.droplets?.length||c.button===!0&&ka.on&&Zt.get(c)?.length)return null;let j=g.unit,R=y.magnify>=0?1:1/(1+y.magnify),O=Math.max(g.hx,j/2)+2,F=Math.max(g.hy,j/2)+2,Z=Math.abs(y.refract)*(1+.35*Math.abs(y.dispersion))*j,C=Math.max(y.blurCenter,y.blurEdge)+Math.log2(Math.max(j*w/2.27,.001)),$=2**(Math.ceil(Math.max(C,0))+2)+4,le=(ke,Qe,Pe)=>{let We=Math.max(0,Math.floor(Y(ke*w,0,Pe)-$)),he=Math.min(Pe,Math.ceil(Y(Qe*w,0,Pe)+$)),Lt=Math.min(Pe,Math.ceil((he-We)/Gi.grain)*Gi.grain);return[Math.max(0,Math.min(We,Pe-Lt)),Lt]},[W,be]=le(g.cx+Math.min(0,R*(g.bodyX-O))-Z,g.cx+Math.max(0,R*(g.bodyX+O))+Z,M),[Xe,Te]=le(g.cy-R*F-Z,g.cy+R*F+Z,D);return be*Te<Gi.most*M*D?{x:W,y:Xe,w:be,h:Te}:null},Hi=(c,g)=>!c||!!g&&c.x<=g.x&&c.y<=g.y&&c.x+c.w>=g.x+g.w&&c.y+c.h>=g.y+g.h,Xa={pad:3,most:.85},qa=(c,g,w,M,D,A)=>{if(D||A||c.blob||c.droplet&&c.droplet.r>0||c.droplets?.length)return null;let y=c.unit,j=Math.max(c.hx/y,.5),R=Math.max(c.hy/y,.5),O=j,F=R,Z=R;if(c.shadow*c.strength>0){let ke=c.shadowSoftness,Qe=c.shadowOffset;if(!(ke>0)||!Number.isFinite(Qe))return null;O=j+1.5*ke,F=R+Math.max(0,ke-Qe,1.5*ke-1.6*Qe),Z=R+Math.max(0,ke+Qe,1.5*ke+1.6*Qe)}let C=y*g,$=(c.cx+c.bodyX)/y,le=c.cy/y,W=Math.max(0,Math.floor(($-O)*C)-Xa.pad),be=Math.min(w,Math.ceil(($+O)*C)+Xa.pad),Xe=Math.max(0,Math.floor((le-F)*C)-Xa.pad),Te=Math.min(M,Math.ceil((le+Z)*C)+Xa.pad);return be>W&&Te>Xe&&(be-W)*(Te-Xe)<Xa.most*w*M?{x:W,y:Xe,w:be-W,h:Te-Xe}:null},Fa=(c,g,w,M,D=!1,A=!1)=>{let y=M!==void 0?M:c.lens(g),j=xn.get(c);if(j||xn.set(c,j={sent:[],box:""}),!y||y.width<2||y.height<2){c.ctx.clearRect(0,0,c.canvas.width,c.canvas.height),j.sent.length=0;return}let R=`${y.left}|${y.top}|${y.width}|${y.height}`;if(R!==j.box){j.box=R;let N=c.canvas.style;N.left=`${y.left}px`,N.top=`${y.top}px`,N.width=`${y.width}px`,N.height=`${y.height}px`}let O=Math.min(window.devicePixelRatio||1,2),F=Math.max(2,Math.round(y.width*O)),Z=Math.max(2,Math.round(y.height*O));(c.canvas.width!==F||c.canvas.height!==Z)&&(c.canvas.width=F,c.canvas.height=Z,j.sent.length=0);let C=y.unit,$=y.refraction,le=!0,W,be,Xe=!!$&&$.paint.length>1,Te=S(y,O),ke=$?.part?ki(c,y,O,F,Z,Te):null;if($){W=H.get(c),W||H.set(c,W={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});let N=performance.now(),mn=W.w===F&&W.h===Z&&W.skip===Te,nn=Hi(W.held,ke);L.active&&Math.abs(L.x-y.screenX)<=y.width/2+De.reach&&Math.abs(L.y-y.screenY)<=y.height/2+De.reach&&(W.near=N);let _n=A&&N-W.near>De.after;if(le=!w&&mn&&nn&&(D||_n||N-W.at<ue),!le){let Sa=Te?Math.max(2,Math.ceil(F/2**Te)):F,wa=Te?Math.max(2,Math.ceil(Z/2**Te)):Z,Ut=p(Sa,wa,Xe?F:0,Xe?Z:0);Ut.back.ctx.setTransform(1,0,0,1,0,0),Ut.back.ctx.clearRect(0,0,Sa,wa),Te?Ut.back.ctx.setTransform(Sa/y.width,0,0,wa/y.height,0,0):Ut.back.ctx.setTransform(O,0,0,O,0,0),Xe&&Ut.front&&(Ut.front.ctx.setTransform(1,0,0,1,0,0),Ut.front.ctx.clearRect(0,0,F,Z),Ut.front.ctx.setTransform(O,0,0,O,0,0)),le=$.paint(Ut.back.ctx,(Ut.front??E).ctx)===!1&&mn&&nn,le||(be=Ut,W.w=F,W.h=Z,W.skip=Te,W.at=N)}}Ct.length=Kt.length=rt.length=0;let Qe=$?Y((1-$.frost)/.4):0,Pe=y.strength*Math.max(0,y.tune?.mirror??1)*Qe,We=Pe>.001?y.reflection:void 0;if(g&&y.reflection&&!We){let N=q.get(c);N&&(N.due=!0)}let he,Lt=!1,Ln,ta=-1;if(We){let N=q.get(c);N||(Ye.fade>0&&we(),q.set(c,N={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),Ln=N;let mn=N,nn=Y(We.height*Ye.reach,Ye.reachMin,Math.max(Ye.reachMin,Ye.reachMax)),_n=Math.max(2,Math.ceil((y.width+2*nn)*V)),Sa=Math.max(2,Math.ceil((y.height+2*nn)*V)),wa=performance.now();if((g||We.live&&w||N.w!==_n||N.h!==Sa||N.reach!==nn)&&(N.due=!0),!(N.due&&N.w&&c.around==="moving"&&!We.live)){if(N.due&&N.w&&ve&&!We.live&&wa-N.at<P)N.busy=!0;else if(N.due&&N.w&&wa-N.at<K)N.timer||(N.timer=window.setTimeout(()=>{mn.timer=0,q.get(c)===mn&&(c.repaint=!0,ct())},K-(wa-N.at)));else if(N.due){N.due=!1,(z.canvas.width!==_n||z.canvas.height!==Sa)&&(z.canvas.width=_n,z.canvas.height=Sa);let Ut=z.ctx;Ut.setTransform(1,0,0,1,0,0),Ut.clearRect(0,0,_n,Sa),Ut.setTransform(V,0,0,V,nn*V,nn*V),We.paint(Ut,nn),he=N,N.since&&wa-N.since>=N.over&&ge(N);let zh=Math.max(0,We.live?Math.min(Ye.fade,K):Ye.fade),Lh=N.pic.tex!==null&&N.w===_n&&N.h===Sa&&N.reach===nn,sc=zh>0?ee(z.canvas):null;Lh&&sc&&N.glance&&ce(sc,N.glance)&&we()?(Lt=!0,N.since=wa,N.over=zh,N.even=!!We.live,N.dx=(y.left-N.left)*V/_n,N.dy=-(y.top-N.top)*V/Sa):Lh||(N.since=0),N.glance=sc,N.w=_n,N.h=Sa,N.at=wa,N.left=y.left,N.top=y.top,N.reach=nn,k.push(N),le=!1}}if(N.since){le=!1;let Ut=(wa-N.since)/N.over;ta=Ut>=1?1:N.even?Ut:.5-.5*Math.cos(Math.PI*Ut),Ut<1&&Se.add(c)}X("uAroundBox",(N.left-y.left-N.reach)/C,(N.top-y.top-N.reach)/C,N.w/V/C,N.h/V/C),X("uAroundScale",V*C),X("uReach",nn/C)}else X("uAroundBox",0,0,1,1),X("uAroundScale",1),X("uReach",0);X("uTextured",$?1:0),X("uRefract",$?.refract??0),X("uMag",$?.magnify??0),X("uDisp",$?.dispersion??0),X("uBlurCenter",$?.blurCenter??0),X("uBlurEdge",$?.blurEdge??0),X("uBlurShift",Math.log2(Math.max(C*O/2.27,.001))),X("uFrost",$?.frost??0),X("uBackSkip",Te),X("uFrostBlur",Math.max(0,$?.blur??0)/C),X("uFrostMix",Y($?.blurMix??1));let Aa=Math.max(0,$?.radial??0);X("uRadial",Aa*window.innerWidth/C,Aa*window.innerHeight/C);let Ot=$?.bezel&&$.bezel.depth>0?$.bezel:void 0;X("uBezel",Ot?Ot.depth/C:0,Ot?Ot.bend/C:0,Ot?Y(Ot.zoom??1,.25,8):1,Ot?Math.max(0,Ot.split??0):0),X("uBezelShine",Ot?Y(Ot.shine??0):0),X("uCssPx",1/C),X("uSize",F,Z),X("uUnit",C*O),X("uDevicePx",1/(C*O)),X("uCenter",y.cx/C,y.cy/C),X("uHalf",Math.max(y.hx/C,.5),Math.max(y.hy/C,.5));let wn=Math.max(0,Math.min(y.radius,y.hx-.5,y.hy-.5)/C);X("uRadius",wn);let va=$?Ot?Ot.depth/C:y.band??0:0;X("uBand",va);let Et=N=>Math.min(Math.max(N,va),Math.max(0,(Math.min(y.hx,y.hy)-.5)/C));X("uFieldRadius",Et(wn));let[qn,Qa,En,eu]=y.corners?y.corners.map(N=>Math.max(0,Math.min(N,y.hx-.5,y.hy-.5)/C)):[wn,wn,wn,wn];X("uCorners",qn,Qa,En,eu),X("uFieldCorners",Et(qn),Et(Qa),Et(En),Et(eu)),X("uBodyX",y.bodyX/C),X("uDrop",(y.droplet?.x??0)/C,(y.droplet?.r??0)/C,(y.droplet?.k??0)/C);let Wa=y.droplets,ht=Wa?Math.min(Ub.length,Wa.length):0;X("uDropCount",ht);for(let N=0;N<ht;N++)X(Ub[N],Wa[N].x/C,Wa[N].y/C,Wa[N].r/C,Wa[N].k/C);let bt=y.blob;X("uBlob",(bt?.x??0)/C,(bt?.y??0)/C,(bt?.hx??0)/C,(bt?.hy??0)/C),X("uBlobShape",(bt?.r??0)/C,(bt?.k??0)/C),X("uBlobNeck",(bt?.neck?.x??0)/C,(bt?.neck?.w??0)/C),X("uBlobFade",bt?.fade?.amount??0,bt?.fade?.reach??.5);let Ht=bt?.material;X("uBlobMat",Y(Ht?.frost??0),Math.max(0,Ht?.blur??0)/C,Math.max(.05,Ht?.bendCurve??1.6),.35*Math.max(.05,Ht?.bendDepth??1)),X("uBlobLine",Math.max(0,Ht?.borderWidth??0)/C,Y(Ht?.borderAlpha??0),Ht?1:0,Y(Ht?.borderShade??1));let Ka=Ht?.color??y.color;X("uBlobLook",Ka[0],Ka[1],Ka[2],Math.max(0,Ht?.saturation??y.tune?.saturation??1)),X("uBevel",Math.max(y.bevel,2));let $t=y.tune??{};X("uRim",.55*y.strength*($t.rim??1)),X("uCaustic",.08*y.strength*($t.caustic??1)),X("uInner",.1*y.strength*($t.inner??1)),X("uTopRefl",.3*y.strength*($t.reflection??1)),X("uTopBase",.02*y.strength*($t.reflection??1)),X("uRimWidth",Math.max(.05,$t.rimWidth??1)),X("uFresnel",.02*($t.fresnel??1));let Ca=y.reflection?Y(y.reflection.height*Ye.reach,Ye.reachMin,Math.max(Ye.reachMin,Ye.reachMax)):0,Za=Math.max(.01,Ye.depth)*Math.max(1,Math.min(y.hx,y.hy,Ca||1/0))/C;X("uMirror",Y(Ye.line)*Pe,Ye.band*Pe,Za,Y(Ye.dim)),X("uSoft",Math.max(0,Ye.soft)*Ca/C);let $a=Math.max(Ye.near+Ye.mid+Ye.far,.001);X("uSeen",Ye.near/$a,Ye.mid/$a,Ye.far/$a,Math.max(0,Ye.gain)),X("uBounce",Math.max(0,Ye.bounce),Y(Ye.tint)*Qe),X("uFall",Math.max(.05,Ye.fall)),X("uUnder",Math.max(0,Ye.under),Math.max(Ye.under+.001,Ye.underFull)),X("uBendCurve",Math.max(.05,$t.bendCurve??1.6)),X("uEdgeBand",.35*Math.max(.05,$t.bendDepth??1)),X("uSaturation",Math.max(0,$t.saturation??1)),X("uFrostEdge",Math.max(.05,$t.frostEdge??1)),X("uShadow",y.shadow*y.strength),X("uShadowSoft",y.shadowSoftness),X("uShadowOffset",y.shadowOffset),X("uShadowFlush",y.shadowFlush?1:0),X("uSurface",...y.surface),X("uColor",...y.color),X("uEdgeClear",y.edgeClear),X("uBorder",...y.border??y.color);let Ja=y.outline&&y.outline.alpha>0?Math.max(0,y.outline.width):0;X("uBorderWidth",y.border?(Math.max(0,y.borderWidth??1)+Ja)/C:0),X("uOutline",...y.outline?.color??y.color,Ja?Y(y.outline.alpha):0),X("uOutlineWidth",Ja/C),X("uBorderAlpha",Y(y.borderAlpha??1));let{aim:Dn,mix:zl}=cn(y);X("uLightDir",Math.cos(Dn),Math.sin(Dn)),X("uLightMix",zl);let Mn=y.glow??te(c);X("uGlow",(Mn?.x??0)/C,(Mn?.y??0)/C,(Mn?.r??0)/C,Math.max(0,Mn?.amount??0)),X("uGlowHalo",Mn?.halo?Mn.halo.around==="blob"&&bt?2:1:0,Y(Mn?.halo?.amount??0)),X("uGlowBlob",Y(Mn?.blob??1));let qe=re.get(c),hn=y.lightOf&&y.lightOf!==c?re.get(y.lightOf):void 0;if(hn)qe={...hn,x:hn.x+hn.sx-hn.bodyX-y.screenX,y:hn.y+hn.sy-y.screenY};else if(gn.on&&y.pointerLight!==!1){if(!qe){let mn=oe(c);qe={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!mn&&getComputedStyle(mn).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},re.set(c,qe)}qe.sx=y.screenX+y.bodyX,qe.sy=y.screenY,qe.hx=y.hx,qe.hy=y.hy,qe.bodyX=y.bodyX,qe.blob=bt?{x:bt.x,y:bt.y,hx:bt.hx,hy:bt.hy}:null;let N=qe.press||Q.id!==-1&&wt(c,qe)&&U(c);N!==qe.press&&($e=!0,N&&(qe.x=Q.x-y.screenX,qe.y=Q.y-y.screenY,qe.onBlob=gt(qe)&&(Math.abs(Q.x-qe.sx)>qe.hx||Math.abs(Q.y-qe.sy)>qe.hy))),qe.press=N}let ya=qe?Tl(qe,y):null;ya?X("uLight",ya[0]/C,ya[1]/C,ya[2]/C,ya[3]):X("uLight",0,0,1,0);let xa=c.button===!0&&ka.on?Zt.get(c):void 0,hr=xa?Math.min(ba,xa.length/fn):0;X("uNearCount",hr),hr&&X("uNearFade",Math.max(.01,ka.lightFade));for(let N=0;N<hr;N++){let mn=Ra[N];for(let nn=0;nn<mn.length;nn++){let _n=N*fn+nn*4;X(mn[nn],xa[_n],xa[_n+1],xa[_n+2],xa[_n+3])}X(Ko[N],xa[N*fn+fn-2],xa[N*fn+fn-1])}if(le&&j.sent.length===Ct.length&&Ct.every((N,mn)=>N===j.sent[mn]))return;j.sent=Ct.slice(),(e.width<F||e.height<Z)&&(e.width=Math.max(e.width,F),e.height=Math.max(e.height,Z)),t.viewport(0,0,F,Z),t.activeTexture(t.TEXTURE0),W&&be?W.held=m(W.back,be.back.canvas,!0,ke):t.bindTexture(t.TEXTURE_2D,W?.back.tex??Ee.back),t.activeTexture(t.TEXTURE1),W&&be?.front&&Xe?m(W.front,be.front.canvas,!1):t.bindTexture(t.TEXTURE_2D,Xe&&W?.front.tex||Ee.front),he&&Lt?([he.pic,he.was]=[he.was,he.pic],t.activeTexture(t.TEXTURE5),m(he.next,z.canvas,!0)):he&&(t.activeTexture(he.since?t.TEXTURE5:t.TEXTURE2),m(he.since?he.next:he.pic,z.canvas,!0)),Ln?.since&&(ta>=1?ge(Ln):it(Ln,ta,F,Z)),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,Ln?.pic.tex||Ee.back),_e();let Rh=$&&!bt?.material?Math.max(0,$.blur??0)*Math.min(1,Math.max(.05,$t.frostEdge??1))*O:0,Pa=Rh>=me.sigma&&4*y.hx*y.hy*O*O>=me.area?Math.min(me.most,Math.floor(Rh/me.texel)):0,Ah=Pa>=2?Math.ceil(F/Pa)+1:0,Ch=Pa>=2?Math.ceil(Z/Pa)+1:0;if(Pa>=2&&At(Ah,Ch)){let N=1/(Pa*Ae.w),mn=1/(Pa*Ae.h);t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,Ee.front),t.bindFramebuffer(t.FRAMEBUFFER,Ae.fbo),t.invalidateFramebuffer(t.FRAMEBUFFER,[t.COLOR_ATTACHMENT0]),t.viewport(0,0,Ah,Ch),t.uniform4f(Ge,1,Pa,N,mn),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,F,Z),t.bindTexture(t.TEXTURE_2D,Ae.tex),t.uniform4f(Ge,2,Pa,N,mn),Ve=2}else Ve&&(t.uniform4f(Ge,0,1,0,0),Ve=0);let Tn=qa(y,O,F,Z,hr,!!Mn?.halo);Tn&&(t.enable(t.SCISSOR_TEST),t.scissor(Tn.x,Z-Tn.y-Tn.h,Tn.w,Tn.h)),t.drawArrays(t.TRIANGLES,0,3),c.ctx.clearRect(0,0,F,Z),Tn?(t.disable(t.SCISSOR_TEST),c.ctx.drawImage(e,Tn.x,e.height-Z+Tn.y,Tn.w,Tn.h,Tn.x,Tn.y,Tn.w,Tn.h)):c.ctx.drawImage(e,0,e.height-Z,F,Z,0,0,F,Z),c.drawn?.()},Ya=new Set,Xi=c=>{let g=!1;for(let w of[...Ya])w(c)?g=!0:Ya.delete(w);return g},qi=!1,Va=0,Fi=c=>{let g=Va?Math.min((c-Va)/1e3,.03333333333333333):.016666666666666666;Va=c,qi=Xi(g),qi?requestAnimationFrame(Fi):Va=0},Zo=()=>{qi||!Ya.size||(qi=!0,requestAnimationFrame(Fi))},Cl=0,ja=0,$o=c=>{if(Cl=0,ze)return;let g=ja?Math.min((c-ja)/1e3,1/30):1/60;ja=c;let w=Ke.matches,M=L.active&&!w?1:0,D=L.mix;L.mix+=(M-L.mix)*Math.min(1,g*6),Math.abs(L.mix-M)<.002&&(L.mix=M);let A=L.moved||L.mix!==D;L.moved=!1;let y=L.mix!==M;ve=ye||y,Xi(g)&&(y=ve=!0);let j=ka.on;if(!j&&Zt.size){for(let C of Zt.keys())C.near=void 0,C.dirty=!0;Zt.clear()}let R=[],O=!1,F=!1,Z=Ha;Ha=!1;for(let C of st){let $=C.step(g,w),le=zn(C,g,w),W=$||le,be=ne(C,g,w),Xe=ae(C,g,w),Te=be||Xe;(W||Te)&&(y=ve=!0);let ke=j&&C.button===!0;ke&&C.visible!==Rl.has(C)&&(Z=!0);let Qe=Se.delete(C);if(!C.visible)continue;let Pe=C.repaint===!0;if(C.around==="changed"){let We=q.get(C);We&&O?F=!0:(C.around=void 0,We&&(O=Qe=We.due=!0))}if(W||Te||C.dirty||Pe||A||Qe){let We=!(W||Te||C.dirty||Pe||A),he=C.dirty;C.dirty=!1,C.repaint=!1;let Lt=!(W||Te||he||Pe);ke?R.push({v:C,refresh:he,repaint:W||he||Pe,kept:We,lightOnly:Lt}):Fa(C,he,W||he||Pe,void 0,We,Lt)}}if(j&&(R.length||Z)){let C=new Map;for(let W of R)C.set(W.v,W.v.lens(W.refresh));let{changed:$,regrouped:le}=fr(C);for(let W of R)Fa(W.v,W.refresh,W.repaint||le.has(W.v),C.get(W.v),W.kept,W.lightOnly&&!$.has(W.v)&&!le.has(W.v));for(let W of $)W.visible&&!R.some(be=>be.v===W)&&Fa(W,!1,le.has(W),C.get(W))}if($e&&(y=!0),$e=!1,y)for(let C of k)C.busy=!0;if(k.length=0,ye=y,y)ct();else{Cl||(ja=0);let C=!1;for(let[$,le]of q)le.busy&&(le.busy=!1,le.due=!0,le.at=0,$.repaint=!0,C=!0);C&&ct()}(Se.size||F)&&ct()},ct=()=>{!Cl&&!ze&&(Cl=requestAnimationFrame($o))},ui=()=>{for(let c of st)c.dirty=!0;ct()},dr=120,Vt={at:0,timer:0,boxes:new Set,beside:new Set},ri=()=>{let c=dr-(performance.now()-Vt.at);if(c>1){Vt.timer=window.setTimeout(ri,c);return}Vt.timer=0,Vt.boxes.clear();let g=!1;for(let w of Vt.beside)st.has(w)&&(w.around="changed",g=!0);Vt.beside.clear(),g&&ct()};window.addEventListener("scroll",c=>{let g=c.target instanceof Element?c.target:null;if(!(!g||!q.size)){if(!Vt.boxes.has(g)){Vt.boxes.add(g);let w;for(let[M,D]of q){if(!M.visible||!D.w||Vt.beside.has(M)||g.contains(M.canvas))continue;w??(w=g.getBoundingClientRect());let A=M.canvas.getBoundingClientRect();w.right>A.left-D.reach&&w.left<A.right+D.reach&&w.bottom>A.top-D.reach&&w.top<A.bottom+D.reach&&(Vt.beside.add(M),M.around="moving")}}Vt.at=c.timeStamp,Vt.timer||(Vt.timer=window.setTimeout(ri,dr))}},{passive:!0,capture:!0}),window.addEventListener("pointermove",c=>{c.pointerType==="mouse"&&(L.x=c.clientX,L.y=c.clientY,L.active=!0,L.moved=!0,ct())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{L.active=!1,L.moved=!0,ct()}),window.addEventListener("pointerdown",c=>{if(!Rt.on||c.button!==0||Ke.matches||!(c.target instanceof Node)||nh.has(c))return;let g=null,w=null;for(let A of st){let y=oe(A);if(!(A.pull!==!0||!y||!y.contains(c.target)||y.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(fe.get(A)?.by)return;(!w||w.contains(y))&&(g=A,w=y)}}if(!g||!w)return;let M=Ze(g);if(!M.moved){let A=getComputedStyle(w).translate;M.own=!A||A==="none"?null:A.split(" ")}let D=kt(w,M);M.by={id:c.pointerId,x:c.clientX,y:c.clientY,nowX:c.clientX,nowY:c.clientY,cx:D.x,cy:D.y,lastX:D.x,lastY:D.y,size:Math.max(w.offsetWidth,w.offsetHeight)},M.driftX=M.driftY=0,g.held=!0,ct()},{passive:!0,capture:!0}),window.addEventListener("pointermove",c=>{for(let g of fe.values())g.by?.id===c.pointerId&&(g.by.nowX=c.clientX,g.by.nowY=c.clientY,ct())},{passive:!0,capture:!0});let Jo=c=>{for(let[g,w]of fe)w.by?.id===c.pointerId&&(Xn(g,w),ct())};window.addEventListener("pointerup",Jo,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Jo,{passive:!0,capture:!0});let Sn=()=>{L.moved=!0,ct()};window.addEventListener("pointermove",c=>{!gn.on||c.pointerId!==Q.id||(Q.x=c.clientX,Q.y=c.clientY,Q.over=c.target,Sn())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",c=>{!gn.on||c.button!==0||nh.has(c)||(Q.x=c.clientX,Q.y=c.clientY,Q.over=c.target,Q.id=c.pointerId,Sn())},{passive:!0,capture:!0});let dn=c=>{if(c.pointerId===Q.id){Q.id=-1;for(let g of re.values())g.press=!1;Sn()}};window.addEventListener("pointerup",dn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",dn,{passive:!0,capture:!0}),window.addEventListener("pointerdown",c=>{if(c.button!==0||nh.has(c)||!(c.target instanceof Node))return;let g=c.target instanceof Element?c.target.closest(se):null,w=g&&!g.matches('[data-disabled], [aria-disabled="true"]')?g:null,M=null,D=null;for(let y of st){let j=oe(y);!j||j.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(y.button===!0?!(y.pressArea??j).contains(c.target):!w||y.choices===!1||!y.visible||!j.contains(w))||(!D||D.contains(j))&&(M=y,D=j)}let A=M&&Be(M,c.clientX,c.clientY,M.button===!0?void 0:w??void 0);A&&(A.by=c.pointerId)},{passive:!0,capture:!0});let Yi=c=>{for(let g of de.values())g.by===c.pointerId&&(g.by=-1,ct())};window.addEventListener("pointerup",Yi,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Yi,{passive:!0,capture:!0});let Po=c=>{if(c.key!==" "&&c.key!=="Enter")return;let g=c.type==="keydown";if(g&&c.repeat)return;if(!g){for(let j of de.values())j.key=!1;return ct()}let w=document.activeElement;if(!w)return;let M=w.closest(se),D=M&&!M.matches('[data-disabled], [aria-disabled="true"]')?M:null,A=null,y=null;for(let j of st){let R=oe(j);if(!(!R||R.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(j.button===!0){if(!w.contains(j.canvas))continue;let O=Be(j);O&&(O.key=!0)}else D&&j.choices!==!1&&j.visible&&R.contains(D)&&(!y||y.contains(R))&&(A=j,y=R)}if(A&&D){let j=D.getBoundingClientRect(),R=Be(A,j.left+j.width/2,j.top+j.height/2,D);R&&(R.key=!0)}ct()};window.addEventListener("keydown",Po,!0),window.addEventListener("keyup",Po,!0),window.addEventListener("focusout",()=>{for(let c of de.values())c.key=!1;ct()},!0);let Io=c=>{if(c.key!==" "&&c.key!=="Enter")return;let g=c.type==="keydown";if(g&&(!gn.on||c.repeat))return;let w=document.activeElement;for(let[M,D]of re){let A=g&&!D.free&&!!w&&w.contains(M.canvas);A&&!D.key&&!D.press&&(D.x=D.bodyX,D.y=0),D.key=A}ct()};return window.addEventListener("keydown",Io,!0),window.addEventListener("keyup",Io,!0),window.addEventListener("focusout",()=>{for(let c of re.values())c.key=!1;ct()},!0),new MutationObserver(ui).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(ui).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",ui),window.addEventListener("resize",ui,{passive:!0}),e.addEventListener("webglcontextlost",()=>{ze=!0;for(let c of st)c.lost(),c.ctx.clearRect(0,0,c.canvas.width,c.canvas.height);for(let[c,g]of fe){let w=oe(c);c.held=!1,w&&g.moved&&(w.style.translate=""),w&&g.scaled&&(w.style.scale="")}fe.clear(),Zo(),Qs=void 0}),{add:c=>{st.add(c),Ha=!0,ct()},remove:c=>{st.delete(c),re.delete(c),de.delete(c),c.button===!0&&(Ha=!0,ct()),Zt.delete(c),Rl.delete(c),c.near=void 0;let g=fe.get(c);if(g){fe.delete(c),c.held=!1;let D=oe(c);D&&g.moved&&(D.style.translate=""),D&&g.scaled&&(D.style.scale="")}let w=q.get(c);w&&(q.delete(c),Se.delete(c),clearTimeout(w.timer),t.deleteTexture(w.pic.tex),t.deleteTexture(w.was.tex),t.deleteTexture(w.next.tex));let M=H.get(c);M&&(H.delete(c),t.deleteTexture(M.back.tex),t.deleteTexture(M.front.tex))},wake:ct,light:(c,g)=>{c.button===!0||g?.press?Be(c,void 0,void 0,void 0,g?.on,g?.press===!0&&c.button!==!0,g?.brief):Be(c,void 0,void 0,g?.on??oe(c)??void 0,void 0,!1,g?.brief)},lit:c=>(de.get(c)?.glow.x??0)>.004||(re.get(c)?.glow.x??0)>.004,drive:c=>(Ya.add(c),ze?Zo():ct(),()=>{Ya.delete(c)}),resolveColor:I}}var Qs;function ma(){return typeof window>"u"?null:(Qs===void 0&&(Qs=$2()),Qs)}var Zs=Fn(wl(),1);var I2=`
${Gb}
/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */
/* No grey flash on a tap: the glass answers the press itself. */
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
/* Swapped labels and icons rise from a soft blur; a check draws itself in. */
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`;function Ks(){return(0,Zs.jsx)("style",{href:"liquid-glass",precedence:"default",children:I2})}var tt=Fn(wl(),1),rh=80,$s={speed:.6,from:.5,window:80},Js=rh*1.35/120,Fb=.12,ex=.2,tx=.12,nx={omega:17,zeta:.8},ax=.2,lx=.74,ix=.043,ox=1.35,ux=.8,rx={omega:24,zeta:.32},sx=.78,ih=16,cx=.75,fx=1.15,dx=.2,hx=.6,mx="transition-[filter] duration-200 [[data-glass-traveling]_&]:[filter:drop-shadow(0_0_5px_rgb(255_255_255/0.35))]",px=.8,gx=6,Ps="inset(8px 0 round 999px)",bx=.9,vx=4200,or={seconds:2,spread:2,reach:75},yx=e=>{let t=`linear-gradient(90deg,#0000,#000,#0000) center / ${2*or.spread*e}px 100% no-repeat`;return{mask:t,WebkitMask:t}},xx=.6,Sx={omega:18,zeta:1},oh={omega:40,zeta:1},wx={omega:20,zeta:1},Ex={omega:30,zeta:1},Yb=.25,Vb=4,Mx=.75,Tx=.09,jb=.12,Rx=29,Ax=18.7,Cx=.99,zx={omega:13.4,zeta:1},Lx={omega:22,zeta:.75},Dx={sm:{host:"h-10 text-[13px] [&_svg]:size-4",thumb:"size-8",fill:"h-12 w-8",label:"left-10",copy:"left-9 h-10"},md:{host:"h-12 text-sm [&_svg]:size-[18px]",thumb:"size-10",fill:"h-14 w-10",label:"left-12",copy:"left-11 h-12"},lg:{host:"h-14 text-[15px] [&_svg]:size-5",thumb:"size-12",fill:"h-16 w-12",label:"left-14",copy:"left-[52px] h-14"},xl:{host:"h-24 text-[20px] [&_svg]:size-8",thumb:"size-[88px]",fill:"h-[104px] w-[88px]",label:"left-24",copy:"left-[92px] h-24"}},sh={viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round"},_x=[9.5,5.5,16,12,9.5,18.5],Bx=[4.5,12.75,10.5,18.75,19.5,5.25],uh=e=>{let t=_x.map((n,a)=>+Je(n,Bx[a],e).toFixed(2));return`M${t[0]} ${t[1]}L${t[2]} ${t[3]}L${t[4]} ${t[5]}`},Ox=()=>(0,tt.jsx)("svg",{...sh,strokeWidth:"2.5","data-glass-spin":"",children:(0,tt.jsx)("path",{d:"M21 12a9 9 0 1 1-6.22-8.56"})});function Qb({children:e,onConfirm:t,onConfirmError:n,pendingLabel:a,successLabel:l,errorLabel:i,threshold:o=.9,resetAfter:u=0,hint:r=!0,shimmer:s=!0,icon:d,size:h="md",fillClassName:m="bg-[#3291FF] text-white",fill:v=!0,mirror:E=!1,disabled:T=!1,className:B=""}){let b=Dx[h],[f,p]=(0,bn.useState)("idle"),[x,S]=(0,bn.useState)(!1),[H,z]=(0,bn.useState)(!1),k=(0,bn.useRef)(null),q=(0,bn.useRef)(null),V=(0,bn.useRef)(null),Se=(0,bn.useRef)(!0),J=(0,bn.useRef)(""),Re=K=>{p("idle"),S(K),V.current?.unlock()},Me=async()=>{z(!0),S(!1),p("pending");try{await t(),Se.current&&p("success")}catch(K){Se.current&&Re(!0),n?.(K)}},ie=x?i??e:e,ee=s&&!x&&!T,ce=(0,bn.useRef)({run:Me,threshold:o,hint:r,disabled:T,state:f,fill:v,mirror:E,shimmers:ee});ce.current={run:Me,threshold:o,hint:r,disabled:T,state:f,fill:v,mirror:E,shimmers:ee},(0,bn.useEffect)(()=>(Se.current=!0,()=>{Se.current=!1}),[]),(0,bn.useEffect)(()=>V.current?.wake(),[f,ee]),(0,bn.useEffect)(()=>{if(f!=="success"||!u)return;let K=setTimeout(()=>Re(!1),u);return()=>clearTimeout(K)},[f,u]),(0,bn.useEffect)(()=>{let K=k.current,P=q.current,ve=P?.getContext("2d");if(!K||!P||!ve)return;let ye=R=>K.querySelector(`[data-glass-slide="${R}"]`),Ee=ye("track"),ue=ye("bed"),De=ye("label"),me=ye("fill"),Ge=ye("copy"),Ve=ye("status"),Ae=ye("thumb"),At=ye("disc"),zt=ye("done"),en=ye("mark"),Ct=ye("glyph"),Kt=ye("spinner"),rt=ye("check");if(!Ee||!ue||!De||!me||!Ge||!Ve||!Ae||!At||!zt||!en||!Kt||!rt)return;let X=en.querySelector('[data-glass-slide="ink"]'),yn=rt.querySelector("path"),_e=ma(),xn=window.matchMedia("(prefers-reduced-motion: reduce)"),st=0,Ke=0,ze=0,dt=0,je=1,tn=[1,1,1],G=[.2,.57,1],I=[1,1,1],L="none",Q=ce.current.state!=="idle",re=Q,$e=!1,oe=0,gt=0,wt=-1,U=[],ne=0,se=0,de=!1,pe=!1,Be="",ae={x:0,v:0},te={x:0,v:0},fe=1,Ze=1,kt=0,Xn={x:0,v:0},zn=8,cn=8,Tl=!1,ba="",Ra=!1,Ko=!1,fn={x:0,v:0},ea={x:Q?1:0,v:0},Ni={x:0,v:0},Zt={x:0,v:0},Rl={x:0,v:0},Ha={x:0,v:0},oi={x:0,v:0},Al={x:0,v:0},cr=ce.current.state==="success",fr="",Gi=!1,ki=!1,Hi=[],Xa=()=>{let R=ye("band"),O=R?.firstElementChild,F=!!R&&!!O&&ce.current.shimmers&&dn.visible&&!Gi&&!xn.matches;if(F===ki||(ki=F,Hi.forEach(le=>le.cancel()),Hi=[],!F||!R||!O))return;let Z=`translateX(${or.reach}%)`,C=`translateX(${-or.reach}%)`,$={duration:or.seconds*1e3,iterations:1/0};Hi=[R.animate({transform:[C,Z]},$),O.animate({transform:[Z,C]},$)]},qa=null,Fa=null,Ya="",Xi=()=>{Ya=""},qi=(R,O)=>{let F=ki?ye("band"):null,Z=F?.firstElementChild;if(!F||!Z)return;let C=Z.getBoundingClientRect(),$=F.getBoundingClientRect(),le=Math.ceil(C.width),W=Math.ceil(C.height),be=(qa??(qa=document.createElement("canvas"))).getContext("2d"),Xe=(Fa??(Fa=document.createElement("canvas"))).getContext("2d");if(!be||!Xe||!le||!W)return;let Te=Math.min(2,window.devicePixelRatio||1);qa.width=Math.ceil(le*Te),qa.height=Math.ceil(W*Te);let ke=getComputedStyle(Z),Qe=`${le}|${W}|${Te}|${Z.textContent}|${ke.color}|${ke.font}|${ke.letterSpacing}|${ke.textTransform}|${ke.direction}|${document.documentElement.lang}`;Qe!==Ya&&(Ya=Qe,Fa.width=qa.width,Fa.height=qa.height,Xe.setTransform(Te,0,0,Te,0,0),xl(Xe,Z,{origin:C})),be.drawImage(Fa,0,0),be.setTransform(Te,0,0,Te,0,0);let Pe=$.left+$.width/2-C.left,We=or.spread*(Z.textContent??"").length,he=be.createLinearGradient(Pe-We,0,Pe+We,0);if(he.addColorStop(0,"rgba(0,0,0,0)"),he.addColorStop(.5,"#000"),he.addColorStop(1,"rgba(0,0,0,0)"),be.globalCompositeOperation="destination-in",be.fillStyle=he,be.fillRect(0,0,le,W),R.save(),ba!=="hidden"){let Lt=me.getBoundingClientRect().right-O.left;R.beginPath(),R.rect(Lt,-1e4,2e4,2e4),R.clip()}R.globalAlpha=Number(De.style.opacity||1),R.drawImage(qa,C.left-O.left,C.top-O.top,le,W),R.restore()},Va=()=>{if(st=K.offsetWidth,Ke=K.offsetHeight,ze=Ae.offsetWidth,dt=(Ke-ze)/2,je=Math.max(1,st-Ke),zn=Math.max(0,-ue.offsetTop),cn=Math.max(0,dt-me.offsetTop),K.style.setProperty("--glass-slide-ink",getComputedStyle(me).color),Ge.style.width=`${st-Ke}px`,re&&L==="none"&&(ae.x=te.x=je),_e){let R=_e.resolveColor(getComputedStyle(At).backgroundColor);tn=[R[0],R[1],R[2]];let O=_e.resolveColor(getComputedStyle(zt).backgroundColor);G=[O[0],O[1],O[2]];let F=_e.resolveColor(Sl(K.parentElement));I=[F[0],F[1],F[2]]}},Fi=()=>{let R=Y(ae.x/je),O=Y(ea.x),F=O*je,Z=ze/2,C=L==="drag"?0:Math.max(0,-ae.x),$=Math.min(dx,fx*C/ze),le=Math.max(ae.x,-(dt+Z*$));kt=le;let W=Math.min(0,kt+Z*$),be=Math.max(0,te.x-F-W),Xe=Math.max(0,kt-F-W),Te=Xe-be,ke=12*R,Qe=Y(Math.abs(ae.v)/(22*ze)),Pe=Math.min(ih,cx*Math.min(dt,Math.max(0,-le))),We=Math.min(ih,sx*Math.max(0,le-je));fe=(1+ex*Qe)*(1-$)*(1+jb*oi.x),Ze=(1-tx*Qe)*(1+hx*$)*(1+jb*Al.x),At.style.scale=Math.abs(fe-1)>.004||Math.abs(Ze-1)>.004?`${fe.toFixed(3)} ${Ze.toFixed(3)}`:"";let he=String(+((1-.7*R)*(1-li(0,1/3,O))).toFixed(3)),Lt=Math.max(0,Xn.x)*ix*Ke*(1+ux*Qe),Ln=ox*ze/2;Ae.style.translate=`${kt.toFixed(2)}px`,Ee.style.left=`${(F-Pe).toFixed(2)}px`,Ee.style.right=`${(-We).toFixed(2)}px`,me.style.translate=`${(F+W).toFixed(2)}px`,me.style.width=`${(Math.max(be,Xe)+ze).toFixed(2)}px`;let ta=Lt*px;if(Te>.5||ta>.02){let ht=be+Z,bt=Xe+Z,Ht=qe=>ta*Math.exp(-(((qe-bt)/Ln)**2)),Ka=Math.max(1,Math.round((ht-Z)/6)),$t="",Ca="";for(let qe=0;qe<=Ka;qe++){let hn=Z+(ht-Z)*qe/Ka,ya=Ht(hn);$t+=`L${hn.toFixed(1)} ${(cn-ya).toFixed(2)}`,Ca=`L${hn.toFixed(1)} ${(cn+ze+ya).toFixed(2)}${Ca}`}let Za=ht,$a="",Ja="";if(Te>.5){let qe=Math.min(ax*Te,lx*Z),hn=(ht+Te/2).toFixed(1),ya=(cn+qe).toFixed(2),xa=(cn+ze-qe).toFixed(2);$a=`C${hn} ${ya} ${hn} ${ya} ${bt.toFixed(1)} ${(cn-Ht(bt)).toFixed(2)}`,Ja=`C${hn} ${xa} ${hn} ${xa} ${ht.toFixed(1)} ${(cn+ze+Ht(ht)).toFixed(2)}`,Za=bt}let Dn=Ht(Z),zl=Ht(Za),Mn=qe=>`A${Z} ${(Z+qe).toFixed(2)} 0 0 1 `;me.style.clipPath=`path('M${Z} ${(cn-Dn).toFixed(2)}${$t}${$a}${Mn(zl)}${Za.toFixed(1)} ${(cn+ze+zl).toFixed(2)}${Ja}${Ca}${Mn(Dn)}${Z} ${(cn-Dn).toFixed(2)}Z')`,Tl=!0}else Tl&&(me.style.clipPath=Ps,Tl=!1);let Aa=Math.max(be,Xe)-.5,Ot=ce.current.fill?Je(pe?Y(fn.x):0,1,Y(Aa/gx)):0,wn=Ot<.01?"hidden":Ot>.99?"":String(+Ot.toFixed(3));wn!==ba&&(ba=wn,me.style.visibility=wn==="hidden"?"hidden":"",me.style.opacity=wn==="hidden"?"":wn);let va=st-F+Pe+We;if(Lt>.02&&va-Ke>1){let ht=Ke/2,bt=dt+kt+ze/2-F+Pe,Ht=Dn=>Lt*Math.exp(-(((Dn-bt)/Ln)**2)),Ka=Math.max(2,Math.round((va-Ke)/6)),$t="",Ca="";for(let Dn=0;Dn<=Ka;Dn++){let zl=ht+(va-Ke)*Dn/Ka,Mn=Ht(zl);$t+=`L${zl.toFixed(1)} ${(zn-Mn).toFixed(2)}`,Ca=`L${zl.toFixed(1)} ${(zn+Ke+Mn).toFixed(2)}${Ca}`}let Za=Ht(ht),$a=Ht(va-ht),Ja=Dn=>`A${ht} ${(ht+Dn).toFixed(2)} 0 0 1 `;ue.style.clipPath=`path('M${ht} ${(zn-Za).toFixed(2)}${$t}${Ja($a)}${(va-ht).toFixed(1)} ${(zn+Ke+$a).toFixed(2)}${Ca}${Ja(Za)}${ht} ${(zn-Za).toFixed(2)}Z')`,Ko=!0}else Ko&&(ue.style.clipPath=Ps,Ko=!1);De.style.translate=`${ke.toFixed(2)}px`,De.style.opacity=he,Gi=+he<.01,Ge.style.translate=`${(ke-F-W).toFixed(2)}px`,Ge.style.opacity=he,Ve.style.opacity=String(+li(.5,1,O).toFixed(3));let Et=+Y(Ni.x).toFixed(3),qn=+Y(Zt.x).toFixed(3),Qa=+Y(Rl.x).toFixed(3),En=+Y(Ha.x).toFixed(3),eu=`${Et} ${qn} ${Qa} ${En} ${pe}`;if(eu!==fr){if(fr=eu,zt.style.opacity=pe?"0":String(+Math.sqrt(qn).toFixed(3)),ue.style.opacity=qn>0?String(+(1-qn).toFixed(3)):"",At.style.opacity=qn>0&&!pe?String(+(1-qn).toFixed(3)):"",en.style.opacity=String(+((1-Et)*(1-En)).toFixed(3)),Kt.style.opacity=String(Et),rt.style.opacity=String(+((1-Et)*En).toFixed(3)),X&&yn){let ht=uh(Qa);X.setAttribute("d",ht),yn.setAttribute("d",ht)}else if(Ct){let ht=En>0&&En<1;Ct.style.scale=ht?String(+Je(1,Yb,En).toFixed(3)):"",Ct.style.filter=ht?`blur(${+(Vb*En).toFixed(2)}px)`:"",rt.style.scale=ht?String(+Je(Yb,1,En).toFixed(3)):"",rt.style.filter=ht?`blur(${+(Vb*(1-En)).toFixed(2)}px)`:""}}let Wa=String(Math.round(R*100));Wa!==Be&&K.setAttribute("aria-valuenow",Be=Wa)},Zo=()=>{pe&&(pe=!1,fn.x=fn.v=0,delete K.dataset.glassMoving,delete K.dataset.glassTraveling,dn.dirty=!0)},Cl=()=>{pe||!_e||!dn.visible||xn.matches||(Va(),pe=!0)},ja=()=>{Q=!0,L="none",K.style.cursor=""},$o=null,ct=!1,ui=(R,O)=>($o=ct&&pe?K.getBoundingClientRect():null,ct=dr(R,O),ct),dr=(R,O)=>{let F=Q?je:0;L==="drag"?F=oe<0?dt*oe/(ze/2-oe):Math.min(oe,je):L==="keys"?F=se*je:L==="hold"&&(ne=O?1:Math.min(1,ne+R/bx),F=ne*je,ne>=1&&ja());let Z=!1;if(O)ae.x=te.x=F,ae.v=te.v=Xn.x=Xn.v=0,Zo();else{let We=L==="drag"||L==="hold";L!=="none"&&(Ra=!1);let he=pt(ae,F,We?ha.drag:Ra?Lx:ha.slide,R);he||(Ra=!1);let Lt=pe&&(We||Math.abs(ae.x-F)>ze*.06),Ln=pe&&pt(fn,Lt?1:0,ha.press,R);if(pe){let Ot=Q&&L==="none"&&!ce.current.fill&&fn.x>.5;!Lt&&!Ot?delete K.dataset.glassTraveling:"glassMoving"in K.dataset&&(K.dataset.glassTraveling="")}let ta=pt(te,ae.x,nx,R),Aa=pt(Xn,We?1:0,rx,R);Z=he||Ln||ta||Aa}Q&&!re&&!$e&&Math.abs(ae.x-je)<=ze*.06&&(re=!0,de=!0,ce.current.run());let C=re?1:0,$=!1;O?(ea.x=C,ea.v=0):$=pt(ea,C,zx,R);let le=!1;$e&&ea.x<=Tx&&($e=Q=!1,le=Ra=!0);let W=ce.current.state,be=W==="success"&&L==="none"&&ea.x>Cx;be&&!cr&&!O&&(oi.v+=Rx,Al.v+=Ax,_e?.light(dn,{on:At,press:!0,brief:!0})),cr=be;let Xe=W==="pending"&&ea.x>xx?1:0,Te=be||W!=="success"&&Zt.x>.5&&ea.x>Mx?1:0,ke=be?1:0,Qe=!1;if(O)Ni.x=Xe,Zt.x=Ha.x=Te,Rl.x=ke,oi.x=Al.x=0,Ni.v=Zt.v=Rl.v=Ha.v=oi.v=Al.v=0;else{let We=pt(Ni,Xe,Xe?Sx:oh,R),he=pt(Zt,Te,oh,R),Lt=pt(Rl,ke,wx,R),Ln=pt(Ha,Te,X?oh:Ex,R),ta=pt(oi,0,ha.hoverX,R),Aa=pt(Al,0,ha.hoverY,R);Qe=We||he||Lt||Ln||ta||Aa}Fi(),Xa();let Pe=ki&&pe&&fn.x>.05;return Z||$||Qe||le||Pe||L==="hold"&&!O},Vt=0,ri=0,Jo=R=>{Vt=0;let O=ri?Math.min((R-ri)/1e3,1/30):1/60;ri=R,ui(O,xn.matches)?Vt=requestAnimationFrame(Jo):ri=0},Sn=()=>{_e?_e.wake():Vt||(Vt=requestAnimationFrame(Jo))},dn={canvas:P,ctx:ve,dirty:!1,visible:!1,step:ui,lens:R=>{if(!pe||!_e)return null;R&&(Va(),Xi());let O=Y(fn.x,-.12,1.15),F=Y(fn.x),Z=1-F,C=ce.current.state!=="idle"?72:0,$=Math.round(ze*.75+12)+ih+C,le=Math.round(ze*.3+6)+C,W=Math.round(ze*1.1+8)+C,be=$o??K.getBoundingClientRect();$o=null;let Xe=dt+kt+ze/2,Te=_e;return{left:-$,top:-le,width:st+2*$,height:Ke+le+W,unit:ze/rh,cx:$+Xe,cy:le+Ke/2,hx:ze/2*(1+Fb*O)*fe,hy:ze/2*(1+Fb*O)*Ze,radius:999,bodyX:0,bevel:Je(rh*.42,62*Js,F),shadow:.12*Je(.55,1,F),shadowSoftness:34*Js*Je(.6,1,F),shadowOffset:22*Js*Je(.5,1,F),strength:1,color:lh(tn,G,Y(Zt.x)),surface:I,edgeClear:0,refraction:{paint:ke=>{ke.translate($,le),xl(ke,K,{origin:be,skip:Qe=>Qe===P||Qe===Ae||Qe.dataset.glassSlide==="band",onStale:()=>{dn.dirty=!0,Te.wake()}}),qi(ke,be)},refract:Je(6,37,F)*Js*Je(.06,1,F),magnify:.12*F,dispersion:.12*F,blurCenter:Je(.35,4,Z),blurEdge:Je(2.2,4,Z),frost:Z,part:!0},cursorLight:!0,pointerLight:!0,reflection:ce.current.mirror?{height:ze,paint:(ke,Qe)=>{lr(ke,document.body,{left:be.left-$,top:be.top-le,width:st+2*$,height:Ke+le+W},Qe,{skip:Pe=>Pe===P||Pe===Ae||Pe.hasAttribute("data-glass-skip"),onStale:()=>{dn.dirty=!0,Te.wake()}})}}:void 0,screenX:be.left+Xe,screenY:be.top+Ke/2}},drawn:()=>{!pe||"glassMoving"in K.dataset||(K.dataset.glassMoving="",(L!=="none"||fn.x>.05)&&(K.dataset.glassTraveling=""))},lost:()=>{_e=null,Zo(),Sn()}},Yi=()=>!Q&&!ce.current.disabled&&ce.current.state==="idle",Po=R=>R.clientX-K.getBoundingClientRect().left,Io=R=>{if(L!=="drag"||R.pointerId!==wt)return;oe=Po(R)-gt;let O=R.timeStamp;for(U.push({x:oe,t:O});U.length>2&&O-U[0].t>$s.window;)U.shift();oe>=je&&ja(),Sn()},c=R=>{if(L!=="drag"||R.pointerId!==wt)return;wt=-1,K.style.cursor="";let O=Y(oe,0,je)/je,F=U[0],Z=F&&R.timeStamp-F.t>0&&R.timeStamp-F.t<=$s.window*2?(oe-F.x)/(R.timeStamp-F.t):0;U=[],R.type==="pointerup"&&(O>=ce.current.threshold||O>=$s.from&&Z>=$s.speed)?ja():L="none",Sn()},g=R=>{if(R.button!==0||L==="drag"||!Yi())return;let O=Po(R),F=dt+ae.x;if(!(O<F-10||O>F+ze+10)){de=!0,L="drag",wt=R.pointerId,gt=O-ae.x,oe=ae.x,U=[{x:ae.x,t:R.timeStamp}];try{K.setPointerCapture(R.pointerId)}catch{}K.style.cursor="grabbing",Cl(),Sn()}},w=R=>{if(!Yi())return;let O=R.key,F=O==="ArrowRight"||O==="ArrowUp"?.1:O==="ArrowLeft"||O==="ArrowDown"?-.1:O==="PageUp"?.25:O==="PageDown"?-.25:0,Z=O===" "||O==="Enter";!F&&!Z&&O!=="Home"&&O!=="End"||(R.preventDefault(),!(L==="drag"||Z&&R.repeat)&&(de=!0,Z?(L="hold",ne=Y(ae.x/je)):(se=O==="Home"?0:O==="End"?1:Y((L==="keys"?se:0)+F),L="keys",se>=.999?ja():se<=.001&&(L="none")),Cl(),Sn()))},M=()=>{L!=="hold"&&L!=="keys"||(L="none",Sn())},D=R=>{L==="hold"&&(R.key===" "||R.key==="Enter")&&M()};V.current={unlock:()=>{Q&&(re=!1,$e=!0,L="none",Sn())},wake:()=>{Xa(),Sn()}},K.addEventListener("pointerdown",g),K.addEventListener("pointermove",Io),K.addEventListener("pointerup",c),K.addEventListener("pointercancel",c),K.addEventListener("keydown",w),K.addEventListener("keyup",D),K.addEventListener("blur",M);let A=new IntersectionObserver(([R])=>{dn.visible=R.isIntersecting,dn.visible&&(Cl(),dn.dirty=!0,Sn()),Xa()});A.observe(K);let y=new ResizeObserver(()=>{Va(),Fi(),pe&&(dn.dirty=!0),Sn()});y.observe(K),document.fonts?.addEventListener("loadingdone",Xi);let j=setInterval(()=>{de||!ce.current.hint||!Yi()||L!=="none"||!dn.visible||xn.matches||document.hidden||(ae.v=8*ze,Sn())},vx);return Va(),Fi(),_e?.add(dn),()=>{_e?.remove(dn),cancelAnimationFrame(Vt),clearInterval(j),Hi.forEach(R=>R.cancel()),ve.clearRect(0,0,P.width,P.height),A.disconnect(),y.disconnect(),document.fonts?.removeEventListener("loadingdone",Xi),K.removeEventListener("pointerdown",g),K.removeEventListener("pointermove",Io),K.removeEventListener("pointerup",c),K.removeEventListener("pointercancel",c),K.removeEventListener("keydown",w),K.removeEventListener("keyup",D),K.removeEventListener("blur",M),K.style.cursor="",delete K.dataset.glassMoving,delete K.dataset.glassTraveling,K.style.removeProperty("--glass-slide-ink"),V.current=null}},[]);let Ne=H?{"data-glass-in":""}:{},we=f==="pending"?a??"":f==="success"?l??"":"";we&&(J.current=we);let ge="absolute flex items-center justify-center overflow-hidden px-2",it="absolute inset-0 flex items-center justify-center opacity-0";return(0,tt.jsxs)("div",{ref:k,role:"slider",tabIndex:T?-1:0,"aria-label":e,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":f==="idle"?0:100,"aria-valuetext":we||void 0,"aria-busy":f==="pending","aria-disabled":T||f!=="idle"||void 0,"data-glass-host":"","data-state":f,"data-disabled":T?"":void 0,className:`relative isolate block w-full cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full font-medium whitespace-nowrap text-neutral-600 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 aria-disabled:cursor-default data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 dark:text-neutral-300 ${b.host} ${B}`,children:[(0,tt.jsx)(Ks,{}),(0,tt.jsx)("canvas",{ref:q,"aria-hidden":!0,style:{position:"absolute",zIndex:30,maxWidth:"none",pointerEvents:"none",width:0,height:0}}),(0,tt.jsxs)("span",{"aria-hidden":!0,"data-glass-slide":"track",className:"absolute inset-y-0 right-0 left-0",children:[(0,tt.jsx)("span",{"data-glass-slide":"bed",className:"absolute inset-x-0 -inset-y-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1]",style:{clipPath:Ps}}),(0,tt.jsx)("span",{"data-glass-slide":"done",className:`absolute inset-0 rounded-full opacity-0 ${m}`}),(0,tt.jsx)("span",{"data-glass-slide":"status",className:"absolute top-0 right-full flex h-full items-center pr-3 text-neutral-900 opacity-0 dark:text-white",children:(0,tt.jsx)("span",{...Ne,children:J.current},J.current)})]}),(0,tt.jsx)("span",{"aria-hidden":!0,"data-glass-slide":"label",className:`${ge} inset-y-0 right-0 ${b.label} ${x?"text-red-600 dark:text-red-400":""}`,children:ee?(0,tt.jsxs)("span",{className:"relative",children:[(0,tt.jsx)("span",{className:"motion-safe:text-neutral-400 dark:motion-safe:text-neutral-500",children:ie}),(0,tt.jsx)("span",{"data-glass-slide":"band",className:"absolute inset-0 [transform:translateX(-75%)] text-black motion-reduce:hidden dark:text-white",style:yx(ie.length),children:(0,tt.jsx)("span",{className:"absolute inset-0 [transform:translateX(75%)]",children:ie})})]}):ie}),(0,tt.jsx)("span",{"aria-hidden":!0,"data-glass-slide":"fill",className:`absolute -top-1 left-1 overflow-hidden rounded-full ${b.fill} ${m}`,style:{clipPath:Ps},children:(0,tt.jsx)("span",{"data-glass-slide":"copy",className:`${ge} top-1 ${b.copy}`,children:ie})}),(0,tt.jsxs)("span",{"aria-hidden":!0,"data-glass-slide":"thumb",className:`absolute top-1 left-1 z-40 flex items-center justify-center text-neutral-900 transition-colors duration-150 ${v?"[[data-glass-traveling]_&]:text-[color:var(--glass-slide-ink)]":"dark:[[data-glass-traveling]_&]:text-white"} [&_svg]:shrink-0 ${b.thumb}`,children:[(0,tt.jsx)("span",{"data-glass-slide":"disc",className:"absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.14),0_3px_8px_rgb(0_0_0/0.12)] [[data-glass-moving]_&]:opacity-0"}),(0,tt.jsx)("span",{"data-glass-slide":"mark",className:`relative flex ${E?mx:""}`,children:(0,tt.jsx)("span",{"data-glass-slide":"glyph",className:"flex",children:d??(0,tt.jsx)("svg",{...sh,strokeWidth:"2.25",children:(0,tt.jsx)("path",{"data-glass-slide":"ink",d:uh(0)})})})}),(0,tt.jsx)("span",{"data-glass-slide":"spinner",className:it,children:(0,tt.jsx)(Ox,{})}),(0,tt.jsx)("span",{"data-glass-slide":"check",className:`${it} text-[color:var(--glass-slide-ink)]`,children:(0,tt.jsx)("svg",{...sh,strokeWidth:d?2.5:2.25,children:(0,tt.jsx)("path",{d:uh(1)})})})]}),(0,tt.jsx)("span",{role:"status",className:"sr-only",children:we||(x?i??"":"")})]})}var qo=Fn(si(),1);var Di=Fn(wl(),1),ch=80,Is=ch*1.35/120,Ux=.12,Nx=.35,Gx=100,kx=80;function Wb(e,t,n){let a=getComputedStyle(e).borderTopLeftRadius;return a.endsWith("%")?Math.min(t,n)*parseFloat(a)/100:parseFloat(a)||0}var Kb=new WeakMap;function Zb(e,t,n,a,l,i,o,u){let r=Kb.get(t);r||Kb.set(t,r=new Map);let s=r.get(n);if(!s){let d=t.cloneNode(!0);d.removeAttribute("class"),d.setAttribute("xmlns","http://www.w3.org/2000/svg"),d.setAttribute("width",String(i)),d.setAttribute("height",String(o)),d.style.color=n,s=new Image,s.onload=u,s.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(d))}`,r.set(n,s)}s.complete&&s.naturalWidth&&e.drawImage(s,a,l,i,o)}var $b=e=>!!e&&e!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function Hx(e,t,n,a,l,i){let o=n.getBoundingClientRect(),u;try{u=Intl.getCanonicalLocales(document.documentElement.lang)[0]}catch{}let r=s=>{if(s instanceof HTMLCanvasElement||s.hasAttribute("data-glass-highlight"))return;let d=getComputedStyle(s);if(d.display==="none"||d.visibility==="hidden")return;let h=s.getBoundingClientRect(),m=h.left-o.left,v=h.top-o.top;if(s instanceof SVGSVGElement){if(h.width<1||h.height<1)return;Zb(e,s,l(d.color),m,v,h.width,h.height,i),Zb(t,s,a,m,v,h.width,h.height,i);return}if(d.display!=="contents"&&h.width>1&&h.height>1){let E=Math.min(parseFloat(d.borderTopLeftRadius)||0,h.width/2,h.height/2);$b(d.backgroundColor)&&(e.beginPath(),e.roundRect(m,v,h.width,h.height,E),e.fillStyle=d.backgroundColor,e.fill());let T=parseFloat(d.borderTopWidth)||0;T>0&&d.borderTopStyle!=="none"&&$b(d.borderTopColor)&&(e.beginPath(),e.roundRect(m+T/2,v+T/2,h.width-T,h.height-T,Math.max(0,E-T/2)),e.lineWidth=T,e.strokeStyle=d.borderTopColor,e.stroke())}for(let E of s.childNodes)if(E instanceof Element)r(E);else if(E.nodeType===Node.TEXT_NODE&&E.textContent?.trim()){let T=document.createRange();T.selectNodeContents(E);let B=T.getBoundingClientRect();if(B.width<1)continue;let b=E.textContent.trim(),f=d.textTransform==="uppercase"?b.toLocaleUpperCase(u):d.textTransform==="lowercase"?b.toLocaleLowerCase(u):b;for(let[p,x]of[[e,l(d.color)],[t,a]]){p.font=`${d.fontStyle} ${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,p.letterSpacing=d.letterSpacing==="normal"?"0px":d.letterSpacing,p.textAlign="left",p.textBaseline="alphabetic";let S=p.measureText(f);p.fillStyle=x,p.fillText(f,B.left-o.left,B.top-o.top+(B.height-S.fontBoundingBoxAscent-S.fontBoundingBoxDescent)/2+S.fontBoundingBoxAscent)}}};r(n)}function Jb({value:e,orientation:t,disabled:n=!1}){let a=(0,qo.useRef)(null),l=(0,qo.useRef)(null);return(0,qo.useEffect)(()=>{let i=a.current,o=i?.parentElement,u=i?.getContext("2d"),r=n?null:ma();if(!i||!o||!u||!r)return;let s=window.matchMedia("(prefers-reduced-motion: reduce)"),d=null,h=!1,m=!1,v=!1,E=-1,T=!1,B=null,b=null,f=!1,p=!1,x=0,S=0,H=null,z=[0,0,0],k=[1,1,1],q="white",V=[1,1,1],Se=G=>{let[I,L,Q]=G.map(re=>re<=.04045?re/12.92:((re+.055)/1.055)**2.4);return .2126*I+.7152*L+.0722*Q},J=G=>{let I=r.resolveColor(G),L=Se([0,1,2].map(re=>Je(V[re],I[re],I[3]))),Q=Se(V);return(Math.max(L,Q)+.05)/(Math.min(L,Q)+.05)},Re=G=>J(q)>=J(G)?q:G,Me={x:0,v:0},ie={x:0,v:0},ee={x:0,v:0},ce={x:0,v:0},Ne={x:0,v:0},we={x:0,v:0},ge={x:1,v:0},it=G=>{Me.x=G.x,ie.x=G.y,ee.x=G.w,ce.x=G.h,Ne.x=G.r??Math.min(G.w,G.h)/2,Me.v=ie.v=ee.v=ce.v=Ne.v=0},K=()=>[...o.querySelectorAll('[role="radio"], [role="tab"]')].map(G=>{let I=o.getBoundingClientRect(),L=G.getBoundingClientRect();return{el:G,x:L.left-I.left+L.width/2,y:L.top-I.top+L.height/2,w:L.width,h:L.height}}),P=G=>G.length>=2&&Math.min(...G.map(I=>I.x+I.w/2))>Math.max(...G.map(I=>I.x-I.w/2))&&Math.max(...G.map(I=>I.y))-Math.min(...G.map(I=>I.y))>.5,ve=()=>{if(t==="vertical"||t==="horizontal")m=t==="vertical";else{let G=o.getAttribute("aria-orientation")??o.getAttribute("data-orientation");m=G==="vertical"||G==="horizontal"?G==="vertical":P(K())}o.style.touchAction=m?"pan-x":"pan-y"},ye=(G,I,L,Q,re)=>{if(m){let oe=L.map(gt=>gt.y);return{x:Q.x,y:Y(I,Math.min(...oe),Math.max(...oe)),w:Q.w,h:Q.h,r:re}}let $e=L.map(oe=>oe.x);return{x:Y(G,Math.min(...$e),Math.max(...$e)),y:Q.y,w:Q.w,h:Q.h,r:re}},Ee=(G,I,L=K())=>{let Q=m&&P(L),re=null,$e=1/0;for(let oe of L){let gt=m?Math.abs(oe.y-I)+(Q?0:Math.max(0,Math.abs(oe.x-G)-oe.w/2)*4):Math.abs(oe.x-G)+Math.abs(oe.y-I)*4;gt<$e&&($e=gt,re=oe)}return re},ue=()=>{h=!1,we.x=we.v=0,f=p=!1,ge.x=1,ge.v=0,H?.cancel(),H=null,d&&it(d),delete o.dataset.glassMoving,delete o.dataset.glassTraveling,Ge.dirty=!0,setTimeout(()=>{let G=o.querySelector("[data-glass-highlight]")?.parentElement;!h&&G&&(q=getComputedStyle(G).color)},400)},De=!1,me=()=>{h||!d||(it(d),h=!0)},Ge={canvas:i,ctx:u,dirty:!1,visible:!1,step:(G,I)=>{if(!h||!d)return!1;if(I)return ue(),!1;let L=d,Q=B!==null||b!==null;if(Q){let ae=K(),te=B??Me.x,fe=b??ie.x,Ze=Ee(te,fe,ae);Ze&&ae.length&&(L=ye(te,fe,ae,Ze,d.r))}else f&&(L={x:Me.x,y:ie.x,w:ee.x,h:ce.x,r:d.r});let re=Q?ha.drag:ha.slide,$e=pt(Me,L.x,re,G),oe=pt(ie,L.y,re,G),gt=pt(ee,L.w,re,G),wt=pt(ce,L.h,re,G),U=L.r!==null&&pt(Ne,L.r,re,G),ne=!Q&&Math.hypot(Me.x-L.x,ie.x-L.y)>(m?d.h:d.w)*.06;De&&!ne&&!v&&!f&&!p&&r.light(Ge,{brief:!0}),De=ne;let se=v||ne||f;!se||p?delete o.dataset.glassTraveling:"glassMoving"in o.dataset&&(o.dataset.glassTraveling="");let de=pt(we,se?1:0,ha.press,G),pe=pt(ge,p?0:1,ha.press,G);if(p&&ge.x<.02)return ue(),!1;let Be=$e||oe||gt||wt||de||U||pe;return!Be&&!v&&!f&&!r.lit(Ge)&&ue(),Be},lens:()=>{if(!h||!d)return null;let G=Y(ge.x,0,1.15);if(G<.02)return null;let I=Y(we.x,-.12,1.15),L=Y(we.x),Q=1-L,re=16,$e=Math.max(d.h,ce.x),oe=Math.round($e*.3+6),gt=Math.round($e*1.1+8),wt=o.getBoundingClientRect(),U=ce.x/ch*G,ne=1+Nx*I,se=ee.x/2*(1+Ux*I)*G,de=ce.x/2*ne*G,pe=Je(ch*.42,62*Is,L),Be=d.r===null,ae=Be?999:Math.min(Ne.x*ne*G,se,de);return{left:-re,top:-oe,width:o.offsetWidth+2*re,height:o.offsetHeight+oe+gt,unit:U,cx:re+Me.x,cy:oe+ie.x,hx:se,hy:de,radius:ae,bodyX:0,bevel:Be?pe:Math.min(pe,ae/U*1.2),band:Be?void 0:pe*.35,shadow:.12*Je(.55,1,L),shadowSoftness:34*Is*Je(.6,1,L),shadowOffset:22*Is*Je(.5,1,L),strength:L,color:z,surface:k,edgeClear:0,refraction:{paint:(te,fe)=>{te.translate(re,oe),fe.translate(re,oe),Hx(te,fe,o,q,Re,()=>{Ge.dirty=!0,r.wake()})},refract:Je(6,37,L)*Is*Je(.06,1,L),magnify:.12*L,dispersion:.12*L,blurCenter:Je(.35,4,Q),blurEdge:Je(2.2,4,Q),frost:Q},cursorLight:!0,pointerLight:!0,reflection:{height:$e,paint:(te,fe)=>{lr(te,document.body,{left:wt.left-re,top:wt.top-oe,width:o.offsetWidth+2*re,height:o.offsetHeight+oe+gt},fe,{skip:Ze=>Ze===i||Ze.hasAttribute("data-glass-skip"),onStale:()=>{Ge.dirty=!0,r.wake()}})}},screenX:wt.left+Me.x,screenY:wt.top+ie.x}},drawn:()=>{!h||"glassMoving"in o.dataset||(o.dataset.glassMoving="",o.dataset.glassTraveling="")},lost:()=>{clearTimeout(x),clearTimeout(S),v=!1,E=-1,B=b=null,ue()}},Ve=()=>{let G=o.querySelector("[data-glass-highlight]"),I=G?.parentElement;if(!G||!I)return null;let L=o.getBoundingClientRect(),Q=I.getBoundingClientRect();if(Q.width<2||Q.height<2)return null;let re=r.resolveColor(getComputedStyle(G).backgroundColor);z=[re[0],re[1],re[2]];let $e=r.resolveColor(Sl(o.parentElement));k=[$e[0],$e[1],$e[2]];let oe=r.resolveColor(getComputedStyle(o).backgroundColor);V=[Je($e[0],oe[0],oe[3]),Je($e[1],oe[1],oe[3]),Je($e[2],oe[2],oe[3])];let gt=getComputedStyle(I);h||(q=gt.color);let wt=Wb(G,Q.width,Q.height);(gt.overflowX!=="visible"||gt.overflowY!=="visible")&&(wt=Math.max(wt,Wb(I,Q.width,Q.height)));let U=Q.width,ne=Q.height;return{x:Q.left-L.left+U/2,y:Q.top-L.top+ne/2,w:U,h:ne,r:wt>=Math.min(U,ne)/2-.5?null:wt}},Ae=G=>{let I=q,L=d,Q=Ve();if(!(Q&&L&&Math.abs(Q.x-L.x)<.5&&Math.abs(Q.y-L.y)<.5&&Math.abs(Q.w-L.w)<.5&&Math.abs(Q.h-L.h)<.5&&Q.r===L.r)){if(f&&(f=p=!1,clearTimeout(S),H?.cancel(),H=null),!G||T||!Q||!L||!Ge.visible||s.matches){d=Q,h&&!v&&ue();return}q=I,me(),d=Q,r.wake()}};l.current=Ae,Ae(!1);let At=0,zt=0,en=!1,Ct=G=>G.clientX-o.getBoundingClientRect().left,Kt=G=>G.clientY-o.getBoundingClientRect().top,rt=()=>{if(x=0,!v||h||!d||!Ge.visible)return;let G=K();if(!G.length)return;let I=B??At,L=b??zt,Q=Ee(I,L,G);if(!Q)return;it(ye(I,L,G,Q,d.r)),ge.x=ge.v=0,we.x=1,we.v=0,f=h=!0,B=I,b=L;let re=o.querySelector("[data-glass-highlight]");H=re?.animate([{opacity:getComputedStyle(re).opacity},{opacity:0}],{duration:140,easing:"ease-out",fill:"both"})??null,r.wake()},X=()=>{S=0,!(!f||v)&&(p=!0,H?.reverse(),r.wake())},yn=G=>{if(G.pointerId!==E)return;let I=Ct(G),L=Kt(G);!en&&Math.abs(m?L-zt:I-At)<4||(en=!0,m?b=L:B=I,x&&(clearTimeout(x),rt()),r.wake())},_e=G=>{if(G.pointerId===E){if(E=-1,removeEventListener("pointermove",yn),removeEventListener("pointerup",_e),removeEventListener("pointercancel",_e),clearTimeout(x),x=0,v=!1,en&&(B!==null||b!==null)&&G.type==="pointerup"){let I=Ee(B??Me.x,b??ie.x);I&&!I.el.querySelector("[data-glass-highlight]")?(I.el.dispatchEvent(new MouseEvent("mousedown",{bubbles:!0,cancelable:!0,button:0})),I.el.click()):f=!1}f&&(G.type==="pointercancel"?X():S=window.setTimeout(X,kx)),B=b=null,r.wake()}},xn=G=>{if(T=!1,G.button!==0||E!==-1||s.matches||!d||!Ge.visible)return;let I=G.target instanceof Element?G.target.closest('[role="radio"], [role="tab"]'):null;if(!I)return;clearTimeout(x),clearTimeout(S),p&&ue(),ve(),v=!0,E=G.pointerId,en=!1,At=Ct(G),zt=Kt(G),!h&&!I.querySelector("[data-glass-highlight]")&&!I.matches(':disabled, [aria-disabled="true"], [data-disabled]')?x=window.setTimeout(rt,Gx):me(),addEventListener("pointermove",yn),addEventListener("pointerup",_e),addEventListener("pointercancel",_e),r.wake()},st=()=>{T=!0},Ke=G=>{E!==-1&&G.preventDefault()};o.addEventListener("pointerdown",xn),o.addEventListener("keydown",st,{capture:!0}),o.addEventListener("dragstart",Ke);let ze=o.style.touchAction;ve();let dt=new MutationObserver(()=>ve());dt.observe(o,{attributes:!0,attributeFilter:["aria-orientation","data-orientation"]});let je=new IntersectionObserver(([G])=>{Ge.visible=G.isIntersecting});je.observe(o);let tn=new ResizeObserver(()=>{ve(),h||Ae(!1)});return tn.observe(o),r.add(Ge),()=>{r.remove(Ge),u.clearRect(0,0,i.width,i.height),je.disconnect(),tn.disconnect(),dt.disconnect(),o.removeEventListener("pointerdown",xn),o.removeEventListener("keydown",st,{capture:!0}),o.removeEventListener("dragstart",Ke),removeEventListener("pointermove",yn),removeEventListener("pointerup",_e),removeEventListener("pointercancel",_e),clearTimeout(x),clearTimeout(S),H?.cancel(),o.style.touchAction=ze,l.current=null,delete o.dataset.glassMoving,delete o.dataset.glassTraveling}},[n,t]),(0,qo.useEffect)(()=>{l.current?.(!0)},[e]),(0,Di.jsxs)(Di.Fragment,{children:[(0,Di.jsx)(Ks,{}),(0,Di.jsx)("canvas",{ref:a,"aria-hidden":!0,style:{position:"absolute",zIndex:30,maxWidth:"none",pointerEvents:"none",width:0,height:0}})]})}var sn={span:420,reach:1.15,in:360,release:220,run:1100,ramp:140,ringIn:120,peek:.08,tight:28,pull:.16,falloff:.45,haze:16,crest:22,trough:8,wake:14,split:2},Xx=120,qx=`#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,Fx=`#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px
uniform float uKeepSoft; // how far in from its edge the picture fades out, CSS px (0: at the edge)

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow(abs((u + 2.6) / 1.4), 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow(abs((u * 0.5 + 0.2) / 0.9), 2.0));

  move *= within;
  blur *= within;

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    // (A box of room around what was pressed lets the picture go softly, over its room: light
    // that reaches past the glass, a lit thumb's halo, fades there and is not cut off on a line.)
    shown *= smoothstep(-0.5 - uKeepSoft, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  // Where it does not show, the picture is not read at all. (Only this: the lines above stay as
  // they are written. Keeping the ripple's own lines for when a ripple runs would spare three
  // exponentials a pixel, and the compiler then rounds one value in two million another way.)
  if (shown <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  outColor = vec4(col.rgb * shown, shown);
}`,ec=.19;function Yx(e,t,n,a){let l=u=>u*e*Math.exp(-u/n)+t*Math.exp(-2*u/n);if(e*n/Math.E+t*Math.exp(-96/n)<ec)return 0;if(l(a)>=ec)return a;let i=Math.min(n,a);if(l(i)<ec)return i;let o=a;for(let u=0;u<24;u++){let r=(i+o)/2;l(r)>=ec?i=r:o=r}return o}var Fo;function Ib(){if(window.ktuWebGL2?.available===!1)return null;if(Fo!==void 0)return Fo;Fo=null;let e=document.createElement("canvas"),t=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1}),n=document.createElement("canvas"),a=n.getContext("2d");if(!t||!a)return null;let l=(d,h)=>{let m=t.createShader(d);return m?(t.shaderSource(m,h),t.compileShader(m),m):null},i=l(t.VERTEX_SHADER,qx),o=l(t.FRAGMENT_SHADER,Fx),u=t.createProgram();if(!i||!o||!u)return null;if(t.attachShader(u,i),t.attachShader(u,o),t.linkProgram(u),!t.getProgramParameter(u,t.LINK_STATUS)){for(let d of[i,o])t.getShaderParameter(d,t.COMPILE_STATUS)||console.warn("[liquid-glass] gather shader failed to compile",t.getShaderInfoLog(d));return null}t.useProgram(u),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let r=t.getAttribLocation(u,"aPos");t.enableVertexAttribArray(r),t.vertexAttribPointer(r,2,t.FLOAT,!1,0,0),t.uniform1i(t.getUniformLocation(u,"uPage"),0);let s={};for(let d of["uRes","uDpr","uO","uSpan","uReach","uScale","uGather","uHaze","uFront","uWidth","uRing","uLean","uWave","uSplit","uKeep","uKeepR","uKeepSoft"])s[d]=t.getUniformLocation(u,d);return e.setAttribute("aria-hidden","true"),e.setAttribute("data-glass-skip",""),e.setAttribute("data-glass-gather",""),e.style.cssText="position:fixed;z-index:2147482999;pointer-events:none;margin:0",e.addEventListener("webglcontextlost",()=>{_i?.end(),Fo=null}),Fo={canvas:e,gl:t,at:s,tex:null,tw:0,th:0,picture:n,ctx:a},Fo}var _i=null;function e1(e,t,n,a){if(!Vx())return null;let l=ma(),i=Ib();if(!l||!i)return null;let{canvas:o,gl:u,at:r,picture:s,ctx:d}=i,h=Math.max(120,t.span??sn.span),m=h*sn.reach,v=Math.max(0,Math.floor(e.x-m)),E=Math.max(0,Math.ceil(t.above??0),Math.floor(e.y-m)),T=Math.min(innerWidth,Math.ceil(e.x+m)),B=Math.min(innerHeight,Math.ceil(e.y+m)),b=T-v,f=B-E;if(b<8||f<8)return null;let p=Math.min(2,devicePixelRatio||1),x=_i?.gather??0;_i?.end();let S=ue=>ue.hasAttribute("data-glass-skip")||!!t.skip?.(ue),H=!1,z=()=>{H=!1,d.setTransform(p,0,0,p,0,0),d.fillStyle=Sl(document.body),d.fillRect(0,0,b,f),xl(d,document.body,{origin:{left:v,top:E},region:{left:v,top:E,right:T,bottom:B},skip:S,onStale:()=>{H=!0}}),u.texSubImage2D(u.TEXTURE_2D,0,0,0,u.RGBA,u.UNSIGNED_BYTE,s),u.generateMipmap(u.TEXTURE_2D)},k=()=>document.getAnimations().some(ue=>{if(ue.playState!=="running")return!1;let De=ue.effect?.target;if(!De)return!1;for(let Ge=De;Ge;Ge=Ge.parentElement)if(S(Ge))return!1;let me=De.getBoundingClientRect();return me.width>0&&me.height>0&&me.right>v&&me.left<T&&me.bottom>E&&me.top<B});s.width=Math.round(b*p),s.height=Math.round(f*p),o.width=s.width,o.height=s.height,o.style.left=`${v}px`,o.style.top=`${E}px`,o.style.width=`${b}px`,o.style.height=`${f}px`,u.viewport(0,0,o.width,o.height),u.activeTexture(u.TEXTURE0),!i.tex||i.tw!==s.width||i.th!==s.height?(i.tex&&u.deleteTexture(i.tex),i.tex=u.createTexture(),u.bindTexture(u.TEXTURE_2D,i.tex),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR_MIPMAP_LINEAR),u.texStorage2D(u.TEXTURE_2D,Math.floor(Math.log2(Math.max(s.width,s.height)))+1,u.RGBA8,s.width,s.height),i.tw=s.width,i.th=s.height):u.bindTexture(u.TEXTURE_2D,i.tex),z();let q=performance.now(),V=Y(h/600,.25,1),Se=.5*m/Math.sqrt(sn.tight);u.uniform2f(r.uRes,b,f),u.uniform1f(r.uDpr,p),u.uniform2f(r.uO,e.x-v,e.y-E),u.uniform1f(r.uSpan,h),u.uniform1f(r.uReach,m),u.uniform1f(r.uScale,V),u.uniform1f(r.uWidth,Se);let J=sn.pull,Re=sn.falloff*h,Me=(t.haze??sn.haze)*V;u.uniform2f(r.uLean,J,sn.falloff),u.uniform4f(r.uWave,t.haze??sn.haze,sn.crest,sn.trough,sn.wake),u.uniform1f(r.uSplit,sn.split);let ie=t.keep&&parseFloat(getComputedStyle(t.keep).borderTopLeftRadius)||0,ee=Math.max(0,t.soft??0),ce="",Ne=()=>{let ue=t.keep?.getBoundingClientRect(),De=ue?`${ue.left},${ue.top},${ue.width},${ue.height}`:"";if(!ue||De===ce)return;ce=De,u.uniform4f(r.uKeep,ue.left+ue.width/2-v,ue.top+ue.height/2-E,ue.width/2,ue.height/2),u.uniform1f(r.uKeepR,Math.min(ue.width/2,ue.height/2,ie));let me=t.keep instanceof HTMLElement&&t.keep.offsetWidth?ue.width/t.keep.offsetWidth:1;u.uniform1f(r.uKeepSoft,ee*me)};u.uniform4f(r.uKeep,0,0,0,0),u.uniform1f(r.uKeepR,0),u.uniform1f(r.uKeepSoft,0),Ne();let we=performance.now(),ge=!1,it=()=>{},K=()=>{ge||(ge=!0,it(),removeEventListener("scroll",P,{capture:!0}),removeEventListener("resize",K),o.remove(),_i===ve&&(_i=null))},P=()=>{a?.()||K()},ve={end:K,gather:x};_i=ve;let ye=!0,Ee=()=>{if(ge)return!1;let ue=performance.now();a?.()||(H?z():ue-q>=Xx&&(q=ue,k()&&z())),t.keep?.isConnected&&!a?.()&&Ne();let De=n(ue-we,x,m);if(!De)return K(),!1;ve.gather=De.gather;let me=De.ring>0?m:Yx(Math.abs(De.gather)*J,Math.abs(De.haze)*Me,Re,m);if(me<=0)return ye||(ye=!0,u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT)),!0;ye=!1,u.uniform1f(r.uGather,De.gather),u.uniform1f(r.uHaze,De.haze),u.uniform1f(r.uFront,De.front),u.uniform1f(r.uRing,De.ring),u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT);let Ge=Math.max(0,Math.floor((e.x-v-me-1)*p)),Ve=Math.min(o.width,Math.ceil((e.x-v+me+1)*p)),Ae=Math.max(0,Math.floor((e.y-E-me-1)*p)),At=Math.min(o.height,Math.ceil((e.y-E+me+1)*p)),zt=Ve-Ge<o.width||At-Ae<o.height;return zt&&(u.enable(u.SCISSOR_TEST),u.scissor(Ge,o.height-At,Math.max(0,Ve-Ge),Math.max(0,At-Ae))),u.drawArrays(u.TRIANGLES,0,3),zt&&u.disable(u.SCISSOR_TEST),!0};return addEventListener("scroll",P,{capture:!0,passive:!0}),addEventListener("resize",K),u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT),document.body.appendChild(o),it=l.drive(Ee),{end:K,canvas:o}}function Vx(){return typeof window>"u"||document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches?!1:!!ma()&&!!Ib()}function t1(e,t={}){_i||e1(e,t,()=>null)?.end()}var Pb=2;function n1(e,t={}){let n=0,a=0,l=0,i=0,o=!1,u=e1(e,t,(r,s,d)=>({gather:n,haze:a,front:l*d,ring:i}),()=>o);return u&&{lean:(r,s=r)=>{n=Y(r,0,Pb),a=Y(s)},ripple:(r,s)=>{l=Y(r),i=Y(s,0,Pb)},still:()=>{o=!0},end:u.end,canvas:u.canvas}}var a1={colorful:{colors:[[255,201,21],[126,196,255],[180,40,230],[235,100,160],[255,176,122],[154,160,255],[127,217,238]],ahead:[255,122,182],behind:[90,190,255]},green:{colors:[[53,186,0],[140,235,90],[0,196,110],[190,250,130],[40,160,60],[110,225,160],[90,210,40]],ahead:[196,255,120],behind:[0,150,70]},ocean:{colors:[[40,120,255],[90,200,255],[20,80,200],[120,230,240],[60,150,255],[150,180,255],[0,180,220]],ahead:[150,230,255],behind:[30,70,220]},sunset:{colors:[[255,140,60],[255,90,120],[255,200,80],[240,70,90],[255,170,120],[220,90,200],[255,120,80]],ahead:[255,220,120],behind:[200,60,160]},mono:{colors:[[240,240,245],[200,205,215],[255,255,255],[170,175,190],[225,228,235],[190,195,205],[245,245,250]],ahead:[255,255,255],behind:[160,165,180]}};function o1(e){let t={type:e,anticipation:.5,travel:2.28,launchGap:0,linger:-.35,rimFade:3.03,returnSpeed:1.45,pull:24,inhale:56,gatherGlow:.33,gatherDots:1,amplitude:34,lensWidth:150,aberration:.78,swell:22,blur:18,blurAhead:90,blurBehind:240,lead:130,tail:300,strength:.92,rimWidth:14,rimUnevenness:1,rimStrength:.82,rimSoftness:343,cornerRadius:62,rimPulse:.6,hairlineWidth:1.5,hairlineOpacity:.9,hairlineWhite:.95,hairlineLinger:.47,hairlineFade:3,orientation:.5,particleCount:64,particleSize:1.8,particleReach:150,particleFlight:30,particleGap:24,particleLife:2.19,particleSpread:1,palette:a1.colorful};return e!=="center"?t:{...t,anticipation:.25,travel:3.43,rimFade:2.51,hairlineLinger:.96,strength:.6,rimStrength:.6,aberration:0,gatherGlow:0,gatherDots:0,particleCount:89,particleLife:3.93,particleSpread:.64,palette:a1.green,cornerRadius:48,pull:14.4,inhale:33.6,amplitude:20.4,lensWidth:90,swell:13.2,blur:10.8,blurAhead:54,blurBehind:144,lead:78,tail:180,rimSoftness:205.8,particleReach:90,particleFlight:18,particleGap:11}}function dh(e){return e.anticipation+Math.max(e.travel*.6,e.linger+e.rimFade,e.linger+e.hairlineLinger+e.hairlineFade,e.particleLife)}function hh(e,t,n,a){let l=(i,o,u)=>{let r=1-i;return 3*r*r*i*o+3*r*i*i*u+i*i*i};return i=>{if(i<=0)return 0;if(i>=1)return 1;let o=0,u=1;for(let r=0;r<24;r++){let s=(o+u)/2;l(s,e,n)<i?o=s:u=s}return l((o+u)/2,t,a)}}var u1=hh(.22,1,.36,1),ur=[.22,1,.36,1],l1=u1;function jx(e){let t=e.easeX1??.22,n=e.easeY1??1,a=e.easeX2??.36,l=e.easeY2??1;return t===.22&&n===1&&a===.36&&l===1?u1:((t!==ur[0]||n!==ur[1]||a!==ur[2]||l!==ur[3])&&(ur=[t,n,a,l],l1=hh(Math.min(Math.max(t,0),1),n,Math.min(Math.max(a,0),1),l)),l1)}var i1=hh(.42,0,.58,1),vn=(e,t,n)=>{let a=Math.min(Math.max((n-e)/(t-e),0),1);return a*a*(3-2*a)};function mh(){return{ox:0,oy:0,tilt:0,spine:0,radius:0,moved:0,squash:1,time:0,energy:0,swell:0,width:0,height:0,gravity:0,glow:0,clearRadius:0,hairClearRadius:0,rim:0,sparkle:0,flying:0,launched:!1,hasCleared:!1,ring:!1,sideways:!1,hold:0}}var Yo=60,Qx=1.4,Wx=.22,Kx=.5,Zx=100,$x=.45,Jx=.2,Px=.55;function r1(e,t,n,a,l,i,o){let u=dh(l),r=Math.min(Math.max(e,0),1)*u,s=r-l.anticipation,d=vn(0,Math.max(l.anticipation,.001),r),h=Math.min(Math.max(s/l.travel,0),1),m=jx(l)(h),v=l.type==="center",E=l.type==="horizontal",T=v?1:Qx,B=t.x+t.w/2,b=t.y+t.h/2,f=Math.min(t.w,t.h)/2,p=E?t.h:t.w,x=v?0:Math.max(0,p/2-f),S=E?Math.PI/2:0,H=Math.cos(S),z=Math.sin(S),k=0;if(!v&&i){let ye=E?i.y-b:i.x-B;k=Math.min(Math.max(ye/Math.max(p/2,1),-1),1)}let q=k*p/2*l.orientation,V=k*l.orientation*$x,Se=S+V,J=vn(0,.45,m),Re=Math.cos(Se),Me=Math.sin(Se),ie=0;for(let ye=0;ye<4;ye++){let Ee=(ye&1?n:0)-B-q*H,ue=(ye&2?a:0)-b-q*z;ie=Math.max(ie,Math.hypot((Re*Ee+Me*ue)*T,-Me*Ee+Re*ue))}let ee=ie+(l.swell+Yo)*T,ce=1-vn(Jx,Px,h),Ne=f+Math.max(l.launchGap,0),we=s<0?Ne+l.inhale*(1-d):Ne+(ee+Zx-Ne)*m,ge=Math.min(Kx*Math.max(l.gatherGlow,0),1),it=f-l.rimSoftness,K=ie+(l.rimSoftness+l.swell)*T,P=o??mh(),ve=vn(0,.1,m);return P.ox=B+q*ve*H,P.oy=b+q*ve*z,P.tilt=S+V*ve,P.spine=x*(1-J),P.radius=we,P.moved=m,P.squash=1+(T-1)*vn(0,.5,m),P.time=r,P.energy=vn(0,.05,h)*ce,P.swell=l.swell*vn(0,.3,m),P.width=n,P.height=a,P.gravity=l.pull*d*(1-vn(0,Wx,s)),P.glow=s<0?ge*d:(ge+(1-ge)*vn(0,.07,h))*ce,P.clearRadius=it+(K-it)*i1((s-l.linger)/Math.max(l.rimFade,.01)),P.hairClearRadius=it+(K-it)*i1((s-l.linger-l.hairlineLinger)/Math.max(l.hairlineFade,.01)),P.rim=l.rimStrength*vn(0,.1,h)*(1-vn(.9,1,r/u)),P.sparkle=vn(0,Math.max(l.anticipation,.001)*.35,r),P.flying=Math.max(s,0),P.launched=s>0,P.hasCleared=we>ee,P.ring=v,P.sideways=E,P.hold=v?f:0,P}var Bi=7,Ix=new Float32Array(Bi*3),fh=(e,t,n)=>{let a=Math.sin(e*t+n)*43758.5453;return a-Math.floor(a)};function s1(e,t,n,a,l){let i=Math.max(t/2-a,0),o=Math.max(n/2-a,0),u=4*(i+o+.5*Math.PI*a),r=Ix;for(let s=0;s<Bi;s++){let d=fh(s,12.9898,1.3),h=fh(s,78.233,4.1),m=fh(s,39.425,2.7),v=u*(s+.35*d)/Bi+e*(-22+44*h)*(1+2*l),E=u/Bi*(.2+.25*m),T=(.25+.3*l)*Math.sin(e*(1.1+1.2*d)*(1+l)+s*2.4);r[s*3]=v,r[s*3+1]=E,r[s*3+2]=(.2+2.6*h)*(1+T)}return r}var eS=.22,tS=.3,tc=(e,t,n)=>{let a=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return a-Math.floor(a)};function c1(e){let t=[];for(let n=0;n<Math.round(e.particleCount);n++){let a=n+1,l=o=>a*o%1,i=l(.5497004779);t.push({index:a,column:(l(.7548776662)*2-1)*.92,heading:l(.7548776662)*2*Math.PI,pace:.35+.72*Math.sqrt(l(.8191725134)),drift:15+50*l(.6710436067),sway:3+11*l(.4142135624),swayRate:2.5+3.5*l(.7320508076),twinkleRate:8+12*l(.2360679775),phase:l(.6180339887)*2*Math.PI,life:e.particleLife*(.4+.6*l(.6457513111)),size:e.particleSize*(.55+.45*i*i),brightness:.3+.7*l(.6055512755),hop:.16+.14*l(.1231056256),hopOffset:l(.472135955)})}return t}function f1(e,t,n,a,l={x:0,y:0,a:0}){let i=.5+.5*Math.sin(t.time*e.twinkleRate+e.phase),o=e.brightness*(.7+.3*i),u=Math.min(Math.max(a.particleSpread,0),1),r=n.x+n.w/2,s=n.y+n.h/2;if(!t.launched){let p=t.time/e.hop+e.hopOffset,x=Math.floor(p),S=p-x,H=vn(0,.25,S)*(1-vn(.55,1,S)),z=1-vn(a.anticipation*.75,a.anticipation,t.time),k=t.sparkle*H*z*o*a.gatherDots;if(t.ring){let P=tc(e.index,x,1)*2*Math.PI,ve=Math.min(n.w,n.h)/2+a.particleGap+a.particleFlight,Ee=ve+Math.max(a.particleReach-ve,0)*tc(e.index,x,2)-a.particleFlight*S*S;return l.x=r+Math.cos(P)*Ee,l.y=s+Math.sin(P)*Ee,l.a=k,l}let q=(t.sideways?n.h:n.w)/2,V=(t.sideways?n.w:n.h)/2,Se=(tc(e.index,x,1)*2-1)*(q+24),J=a.particleGap+a.particleFlight,Re=J+Math.max(a.particleReach-J,0)*tc(e.index,x,2),Me=Math.min(n.w,n.h)/2,ie=V+Re,ee=Math.min(Math.max(Se,-q+Me),q-Me),ce=t.sideways?r+ie:r+Se,Ne=t.sideways?s+Se:s-ie,we=(t.sideways?r+V:r+ee)-ce,ge=(t.sideways?s+ee:s-V)-Ne,it=Math.max(Math.hypot(we,ge),1),K=a.particleFlight*S*S;return l.x=ce+we/it*K,l.y=Ne+ge/it*K,l.a=k,l}let h=(1-vn(e.life*.55,e.life,t.flying))*o,m=e.sway*Math.sin(e.swayRate*t.flying+e.phase)*Math.min(t.flying/.25,1);if(t.ring){let p=Math.min(n.w,n.h)/2,x=p+((t.radius-p)*e.pace+e.drift*t.flying)*u,S=Math.cos(e.heading),H=Math.sin(e.heading);return l.x=t.ox+S*x-H*m,l.y=t.oy+H*x+S*m,l.a=h,l}let v=Math.min(n.w,n.h)/2,E=1+eS*t.moved*e.pace*u,T=e.column*(t.sideways?n.h:n.w)/2*E+m,B=(v+(t.radius-v)*e.pace*u)*(1-tS*e.column*e.column)+e.drift*t.flying*u,b=Math.cos(t.tilt),f=Math.sin(t.tilt);return l.x=t.ox+b*T+f*B,l.y=t.oy+f*T-b*B,l.a=h,l}function nc(e){let t=r=>{let s=r/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)},[n,a,l]=[t(e[0]),t(e[1]),t(e[2])],i=Math.cbrt(.4122214708*n+.5363325363*a+.0514459929*l),o=Math.cbrt(.2119034982*n+.6806995451*a+.1073969566*l),u=Math.cbrt(.0883024619*n+.2817188376*a+.6299787005*l);return[.2104542553*i+.793617785*o-.0040720468*u,1.9779984951*i-2.428592205*o+.4505937099*u,.0259040371*i+.7827717662*o-.808675766*u]}var ph=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,nS=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`,aS=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`,lS=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform vec3 uLumps[${Bi}];
out vec4 outColor;

const float coverZone = ${Yo.toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < ${Bi}; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // ─── The two screens, through the swell (waveLens) ───
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // ─── The colour (waveBand) ───
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow(abs((d - 30.0) / 50.0), 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow(abs((d + 84.0) / 72.0), 2.0)));
  lab.yz *= 1.22;
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow(abs((d + 8.0) / 26.0), 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition —
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`,iS=`#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`,oS=`#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  outColor = vec4(vec3(1.0) * a * cov, a * cov);
}`;function d1(e,t,n){let a=e.createShader(t);if(e.shaderSource(a,n),e.compileShader(a),!e.getShaderParameter(a,e.COMPILE_STATUS))throw new Error(`${t===e.VERTEX_SHADER?"vertex":"fragment"} shader: ${e.isContextLost()?"context lost":e.getShaderInfoLog(a)}`);return a}function ac(e,t,n){let a=e.createProgram();if(e.attachShader(a,d1(e,e.VERTEX_SHADER,t)),e.attachShader(a,d1(e,e.FRAGMENT_SHADER,n)),e.bindAttribLocation(a,0,"aPos"),e.bindAttribLocation(a,0,"aDot"),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)||"link");let l=new Map;return{p:a,loc:o=>(l.has(o)||l.set(o,e.getUniformLocation(a,o)),l.get(o))}}var uS=["uC0","uC1","uC2","uR0","uR1","uR2"],Oi=7;function h1(e){let t=e;return{w:t.naturalWidth||t.videoWidth||t.displayWidth||t.width||1,h:t.naturalHeight||t.videoHeight||t.displayHeight||t.height||1}}var lc=class{constructor(t,n={}){Dt(this,"canvas",t);Dt(this,"gl");Dt(this,"quad");Dt(this,"dots");Dt(this,"main");Dt(this,"blur");Dt(this,"copy");Dt(this,"dot");Dt(this,"screens",{content:null,revealed:null});Dt(this,"blank",null);Dt(this,"sizePt",{w:1,h:1});Dt(this,"farBlur",-1);Dt(this,"field",new Float32Array(19));Dt(this,"dotsSize",0);Dt(this,"pal",new Float32Array(27));Dt(this,"palKey",null);Dt(this,"ahead",new Float32Array(3));Dt(this,"behind",new Float32Array(3));Dt(this,"alpha");Dt(this,"ok");Dt(this,"scratches",new Map);this.alpha=!!n.alpha;let a=window.ktuWebGL2?.available===!1?null:t.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(this.ok=!!a,this.gl=a,!a){this.quad=this.dots=null,this.main=this.blur=this.copy=this.dot=null;return}this.main=ac(a,ph,lS),this.blur=ac(a,ph,nS),this.copy=ac(a,ph,aS),this.dot=ac(a,iS,oS),this.quad=a.createBuffer(),a.bindBuffer(a.ARRAY_BUFFER,this.quad),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),a.STATIC_DRAW),this.dots=a.createBuffer()}get lost(){return!this.ok||this.gl.isContextLost()}get maxTextureSize(){return this.ok?this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE):0}has(t){return!!this.screens[t]}texture(t,n,a,l=!1){let i=this.gl,o=i.createTexture();return i.bindTexture(i.TEXTURE_2D,o),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a?i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,a):i.texImage2D(i.TEXTURE_2D,0,i.RGBA,t,n,0,i.RGBA,i.UNSIGNED_BYTE,null),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,l?i.LINEAR_MIPMAP_LINEAR:i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),l&&i.generateMipmap(i.TEXTURE_2D),o}target(t,n){let a=this.gl,l=this.texture(t,n),i=a.createFramebuffer();return a.bindFramebuffer(a.FRAMEBUFFER,i),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,l,0),{tex:l,fb:i,w:t,h:n}}drop(t){t&&(this.gl.deleteTexture(t.tex),this.gl.deleteFramebuffer(t.fb))}quadDraw(t){let n=this.gl;n.useProgram(t.p),n.bindBuffer(n.ARRAY_BUFFER,this.quad),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.drawArrays(n.TRIANGLE_STRIP,0,4)}blurred(t,n,a,l,i){let o=this.gl,u=n/this.sizePt.w,r=l*u,s=Math.max(1,Math.round(r/5)),d=Math.max(1,Math.round(n/s)),h=Math.max(1,Math.round(a/s)),m=i;(!m||m.w!==d||m.h!==h)&&(this.drop(m),m=this.target(d,h));let v=this.scratch(d,h);o.viewport(0,0,d,h),o.bindFramebuffer(o.FRAMEBUFFER,m.fb),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,t),o.useProgram(this.copy.p),o.uniform1i(this.copy.loc("uTex"),0),o.uniform1f(this.copy.loc("uLod"),Math.log2(s)),this.quadDraw(this.copy);let E=r/s;return o.useProgram(this.blur.p),o.uniform1i(this.blur.loc("uTex"),0),o.uniform1f(this.blur.loc("uSigma"),Math.max(E,.01)),o.bindFramebuffer(o.FRAMEBUFFER,v.fb),o.bindTexture(o.TEXTURE_2D,m.tex),o.uniform2f(this.blur.loc("uStep"),1/d,0),this.quadDraw(this.blur),o.bindFramebuffer(o.FRAMEBUFFER,m.fb),o.bindTexture(o.TEXTURE_2D,v.tex),o.uniform2f(this.blur.loc("uStep"),0,1/h),this.quadDraw(this.blur),o.bindFramebuffer(o.FRAMEBUFFER,null),m}scratch(t,n){let a=`${t}x${n}`,l=this.scratches.get(a);return l||(l=this.target(t,n),this.scratches.set(a,l)),l}setScreen(t,n,a,l,i="content"){if(!this.ok)return;let o=this.gl,{w:u,h:r}=h1(t);this.sizePt.w=n,this.sizePt.h=a;let s=this.screens[i];s&&(s.w!==u||s.h!==r)&&(this.dropScreen(s),s=null),s?(o.bindTexture(o.TEXTURE_2D,s.sharp),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t),o.generateMipmap(o.TEXTURE_2D)):s={sharp:this.texture(u,r,t,!0),near:null,far:null,w:u,h:r},s.near=this.blurred(s.sharp,s.w,s.h,Oi,s.near),s.far=this.blurred(s.sharp,s.w,s.h,Math.max(l,Oi),s.far),this.screens[i]=s,this.farBlur=l}setSize(t,n){this.sizePt.w=Math.max(t,1),this.sizePt.h=Math.max(n,1)}clearScreen(t){this.ok&&(this.dropScreen(this.screens[t]),this.screens[t]=null)}dropScreen(t){t&&(this.gl.deleteTexture(t.sharp),this.drop(t.near),this.drop(t.far))}patchScreen(t,n,a,l){if(!this.ok)return;let i=this.screens[t];if(!i)return;let{w:o,h:u}=h1(n);if(a<0||l<0||a+o>i.w||l+u>i.h)return;let r=this.gl;r.bindTexture(r.TEXTURE_2D,i.sharp),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texSubImage2D(r.TEXTURE_2D,0,a,l,r.RGBA,r.UNSIGNED_BYTE,n),r.generateMipmap(r.TEXTURE_2D)}reblur(t){if(!this.ok)return;let n=this.screens[t];n&&(n.near=this.blurred(n.sharp,n.w,n.h,Oi,n.near),n.far=this.blurred(n.sharp,n.w,n.h,Math.max(this.farBlur,Oi),n.far))}setBlur(t){if(!(!this.ok||t===this.farBlur)){this.farBlur=t;for(let n of[this.screens.content,this.screens.revealed])n&&(n.far=this.blurred(n.sharp,n.w,n.h,Math.max(t,Oi),n.far))}}clear(){if(!this.ok)return;let t=this.gl;t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.canvas.width,this.canvas.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)}blankTexture(){if(!this.blank){let t=this.gl;this.blank=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.blank),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST)}return this.blank}render(t,n,a,l,i={}){if(!this.ok)return;let o=this.screens.content;if(!o&&!this.alpha)return;if(!t&&this.alpha){this.clear();return}let u=i.same?o:this.screens.revealed??o,r=this.gl,s=this.canvas.width,d=this.canvas.height;r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,s,d),r.disable(r.BLEND);let h=this.main;r.useProgram(h.p);let m=o?null:this.blankTexture();for(let x=0;x<6;x++){let S=x<3?o:u,H=S?x%3===0?S.sharp:x%3===1?S.near.tex:S.far.tex:m;r.activeTexture(r.TEXTURE0+x),r.bindTexture(r.TEXTURE_2D,H),r.uniform1i(h.loc(uS[x]),x)}r.uniform2f(h.loc("uSize"),this.sizePt.w,this.sizePt.h),r.uniform2f(h.loc("uPx"),s,d);let v=!!t;if(r.uniform1i(h.loc("uLive"),v?1:0),!t){r.uniform1i(h.loc("uRevealed"),0),this.quadDraw(h);return}let E=o?Math.min(Math.max(i.gain??1,0),1):0,T=t.energy*E,B=t.gravity*E,b=this.field;b[0]=t.ox,b[1]=t.oy,b[2]=t.spine,b[3]=t.radius,b[4]=t.squash,b[5]=t.time,b[6]=T,b[7]=t.swell,b[8]=t.width,b[9]=t.height,b[10]=B,b[11]=t.glow,b[12]=t.clearRadius,b[13]=t.rim,b[14]=t.tilt,b[15]=t.ring?1:0,b[16]=t.hold,b[17]=t.launched?1:0,b[18]=t.hairClearRadius,r.uniform1fv(h.loc("uF"),b);let f=T>0;r.uniform1i(h.loc("uContent"),t.hasCleared?0:1),r.uniform1i(h.loc("uRevealed"),t.launched?1:0),r.uniform1i(h.loc("uLens"),f||B>0?1:0),r.uniform1i(h.loc("uSame"),i.same||u===o?1:0),r.uniform1i(h.loc("uRound"),i.round?1:0),r.uniform1f(h.loc("uFloor"),Math.min(Math.max(i.floor??(this.alpha?0:1),0),1)),r.uniform1f(h.loc("uRelease"),Math.max(i.release??0,0)),r.uniform1f(h.loc("uAmplitude"),n.amplitude),r.uniform1f(h.loc("uLensWidth"),n.lensWidth),r.uniform1f(h.loc("uAberration"),n.aberration),r.uniform1f(h.loc("uBlur"),f?Math.max(n.blur,Oi):0),r.uniform1f(h.loc("uBlurAhead"),n.blurAhead),r.uniform1f(h.loc("uBlurBehind"),n.blurBehind),r.uniform1f(h.loc("uNear"),Oi);let p=Math.min(n.palette.colors.length,9);if(this.palKey!==n.palette){this.palKey=n.palette;for(let x=0;x<p;x++)this.pal.set(nc(n.palette.colors[x]),x*3);this.ahead.set(nc(n.palette.ahead)),this.behind.set(nc(n.palette.behind))}if(r.uniform3fv(h.loc("uPal"),this.pal),r.uniform1i(h.loc("uPalCount"),Math.max(p,1)),r.uniform3fv(h.loc("uAhead"),this.ahead),r.uniform3fv(h.loc("uBehind"),this.behind),r.uniform1f(h.loc("uLead"),n.lead),r.uniform1f(h.loc("uTail"),n.tail),r.uniform1f(h.loc("uStrength"),n.strength),r.uniform1f(h.loc("uRimWidth"),n.rimWidth),r.uniform1f(h.loc("uRimSoftness"),n.rimSoftness),r.uniform1f(h.loc("uCorner"),n.cornerRadius),r.uniform1f(h.loc("uUneven"),n.rimUnevenness),r.uniform1f(h.loc("uPulse"),n.rimPulse),r.uniform1f(h.loc("uHairW"),n.hairlineWidth),r.uniform1f(h.loc("uHairO"),n.hairlineOpacity),r.uniform1f(h.loc("uHairWhite"),n.hairlineWhite),r.uniform3fv(h.loc("uLumps"),a),this.quadDraw(h),l&&l.count>0){let x=this.dot;r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.useProgram(x.p),r.uniform2f(x.loc("uSize"),this.sizePt.w,this.sizePt.h);let S=s/this.sizePt.w;r.uniform1f(x.loc("uScale"),S),r.uniform1f(x.loc("uPoint"),Math.ceil((n.particleSize+1)*S)+2),r.bindBuffer(r.ARRAY_BUFFER,this.dots),this.dotsSize<l.data.length&&(r.bufferData(r.ARRAY_BUFFER,l.data.byteLength,r.DYNAMIC_DRAW),this.dotsSize=l.data.length),r.bufferSubData(r.ARRAY_BUFFER,0,l.data,0,l.count*3),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,3,r.FLOAT,!1,0,0),r.drawArrays(r.POINTS,0,l.count),r.disable(r.BLEND)}}prime(t,n,a,l,i={}){if(!this.ok)return;let o=this.gl;o.enable(o.SCISSOR_TEST),o.scissor(0,0,1,1),this.render(t,n,a,l,i),o.disable(o.SCISSOR_TEST),this.clear()}dispose(){if(!this.ok)return;let t=this.gl;this.dropScreen(this.screens.content),this.dropScreen(this.screens.revealed),this.screens={content:null,revealed:null},this.blank&&t.deleteTexture(this.blank),this.blank=null;for(let n of this.scratches.values())this.drop(n);this.scratches.clear();for(let n of[this.main,this.blur,this.copy,this.dot])t.deleteProgram(n.p);t.deleteBuffer(this.quad),t.deleteBuffer(this.dots)}};var rS=["top","bottom","left","right","center"],In={look:"wave",wave:{},letGo:240,from:"top",colors:null,edge:0,tones:1,soft:0,dusk:0,wake:600,line:30,dots:.5,linger:.5,drag:.2,dragCurve:3,dragHaze:1,warm:3e3,gather:1500,hold:1.35,strike:1.8,sink:0,beat:0,snap:700,ripple:1,rippleRun:900,release:1200,run:1700,ramp:140,peek:.08,tight:15,curve:.4,alpha:1.1,brightness:1.8,dim:1.8,swell:.3,palette:{a:[.3868,.4775,.9051],b:[.3987,.2431,.0931],c:[.5,.5,.5],d:[.4333,.0268,.7671]}},sS=`
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`,m1=200,oc=["pointerdown","wheel","keydown"],cS=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,fS=`
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + uTime * 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`,Vo;function p1(){if(Vo!==void 0)return Vo;Vo=null;let e=document.createElement("canvas"),t=e.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!t)return null;let n=(r,s)=>{let d=t.createShader(r);return d?(t.shaderSource(d,s),t.compileShader(d),d):null},a=n(t.VERTEX_SHADER,cS),l=n(t.FRAGMENT_SHADER,fS),i=t.createProgram();if(!a||!l||!i)return null;if(t.attachShader(i,a),t.attachShader(i,l),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))return console.warn("[sweep] the band shader failed to compile",t.getShaderInfoLog(l)),null;t.useProgram(i),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let o=t.getAttribLocation(i,"a");t.enableVertexAttribArray(o),t.vertexAttribPointer(o,2,t.FLOAT,!1,0,0);let u={};for(let r of["uRes","uTime","uProgress","uAlpha","uTight","uTravel","uHue","uBrightness","uSwell","uCurve","uCenter","uFrom","uOrigin","uEdge","uWake","uLine","uDots","uDpr","uLinger","uUnder","uUnderR","uUnderA","uDusk","uTones","uStops","uC0","uC1","uC2","uC3","uPalA","uPalB","uPalC","uPalD"])u[r]=t.getUniformLocation(i,r);return e.setAttribute("aria-hidden","true"),e.setAttribute("data-glass-skip",""),e.setAttribute("data-sweep-band",""),e.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0",e.addEventListener("webglcontextlost",()=>{e.remove(),Vo=void 0}),g1(),Vo={canvas:e,gl:t,at:u,hue:Math.random()*.4,born:performance.now()},Vo}function g1(){if(document.querySelector("style[data-sweep-css]"))return;let e=document.createElement("style");e.setAttribute("data-sweep-css",""),e.textContent=sS,document.head.appendChild(e)}function uc(e){let t=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_ELEMENT),n=t.nextNode();for(;n;){let a=!0;if(!e.has(n)&&!n.hasAttribute("data-glass-gather")&&!n.hasAttribute("data-sweep-band")){let l=getComputedStyle(n),i=l.getPropertyValue("view-transition-name");i&&i!=="none"&&(n.setAttribute("data-sweep-unnamed",""),e.add(n)),a=l.display!=="none"}n=a?t.nextNode():dS(t)}}function dS(e){do if(e.nextSibling())return e.currentNode;while(e.parentNode());return null}function b1(e){for(let t of e)t.removeAttribute("data-sweep-unnamed");e.clear()}var rr,hS=393*852,mS=9e6,pS={anticipation:0,pull:0,inhale:0,gatherGlow:0,gatherDots:0};function v1(){if(rr!==void 0)return rr;rr=null;let e=document.createElement("canvas"),t=new lc(e,{alpha:!0});if(!t.ok)return null;e.setAttribute("aria-hidden","true"),e.setAttribute("data-glass-skip",""),e.setAttribute("data-sweep-band",""),e.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";let n=()=>{let l=document.createElement("canvas");return l.setAttribute("aria-hidden","true"),l.setAttribute("data-glass-skip",""),l.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none",l},a={canvas:e,renderer:t,pictures:[n(),n()],cut:null};e.addEventListener("webglcontextlost",()=>{e.remove();for(let l of a.pictures)l.remove();rr=void 0}),g1();try{let l=document.createElement("style");l.setAttribute("data-sweep-cut",""),document.head.appendChild(l);let i=l.sheet;i&&(i.insertRule("html[data-sweep]::view-transition-old(root) {}",0),i.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}",1),a.cut=[i.cssRules[0],i.cssRules[1]])}catch{}return rr=a,a}var gS=e=>{let[t,n,a]=x1(e);return[t*255,n*255,a*255]},ic=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function bS(e,t){if(e){let[a,l,i,o]=[0,1,2,3].map(u=>gS(e[u%e.length]));return{colors:[l,i,a,o,l,ic(i,o,.5),ic(l,a,.5)],ahead:o,behind:a}}let n=a=>[0,1,2].map(l=>Y(t.a[l]+t.b[l]*Math.cos(2*Math.PI*(t.c[l]*a+t.d[l])))*255);return{colors:[0,1,2,3,4,5,6].map(a=>n(a/7)),ahead:ic(n(.2),[255,255,255],.45),behind:ic(n(.7),[0,0,0],.3)}}function vS({point:e,keep:t,under:n,span:a,above:l,work:i,change:o,S:u,from:r,colors:s,taken:d,engine:h,w:m}){El=!0;let v=t instanceof HTMLElement?t:null,E=v?.contains(document.activeElement)?document.activeElement:null;v&&(v.inert=!0);let T=()=>{!v||!v.inert||(v.inert=!1,E?.isConnected&&document.activeElement===document.body&&E.focus({preventScroll:!0}))},{canvas:B,renderer:b,pictures:f}=m,p=document.documentElement,x=innerWidth,S=innerHeight,H=d?.lean.canvas.isConnected?d:null,z=H?H.lean:bh(e,a,t,l),k=H?.gather??0,q=H?.haze??0,V=E1(t,e,u.sink,k),Se=()=>u.beat>0?jo(u.beat):void 0,J=r==="center",Re=J?"center":r==="left"||r==="right"?"horizontal":"vertical",Me=r==="right",ie=r==="top",ee=Y(Math.sqrt(x*S/hS),.6,2.2),ce=x/ee,Ne=S/ee,we=o1(Re),ge=we;for(let[U,ne]of Object.entries({...pS,...u.wave}))typeof ne=="number"&&Number.isFinite(ne)&&(ge[U]=ne);we.palette=bS(s,u.palette),we.cornerRadius=0,we.hairlineWidth/=Math.sqrt(ee),we.particleSize/=Math.sqrt(ee);let it=dh(we),K=c1(we),P={data:new Float32Array(K.length*3),count:0},ve=mh(),ye={x:0,y:0,a:0},Ee=J&&n?.isConnected?n.getBoundingClientRect():null,ue=Me?x-e.x:e.x,De=ie?S-e.y:e.y,me;if(J)me=Ee&&Ee.width>0?{x:Ee.left,y:Ee.top,w:Ee.width,h:Ee.height}:{x:ue-29*ee,y:De-29*ee,w:58*ee,h:58*ee};else if(Re==="horizontal"){let U=Math.min(S*.5,240*ee);me={x:-20*ee,y:De-U/2,w:40*ee,h:U}}else{let U=Math.min(x-48*ee,345*ee);me={x:ue-U/2,y:S-20*ee,w:U,h:40*ee}}let Ge={x:me.x/ee,y:me.y/ee,w:me.w/ee,h:me.h/ee},Ve=Math.min(2,devicePixelRatio||1,Math.sqrt(mS/(x*S))),Ae=Math.max(1,Math.round(x*Ve)),At=Math.max(1,Math.round(S*Ve)),zt=U=>U.hasAttribute("data-glass-skip")||U===t,en=(U,ne)=>{let se=f[U];se.isConnected||document.body.appendChild(se),(se.width!==Ae||se.height!==At)&&(se.width=Ae,se.height=At);let de=se.getContext("2d");return de?(de.setTransform(Me?-Ve:Ve,0,0,ie?-Ve:Ve,Me?Ae:0,ie?At:0),de.globalAlpha=1,de.fillStyle=Sl(document.body),de.fillRect(0,0,x,S),xl(de,document.body,{origin:{left:0,top:0},region:{left:0,top:0,right:x,bottom:S},skip:zt}),b.setScreen(se,ce,Ne,we.blur,ne),!0):!1};B.width=Ae,B.height=At,B.style.width=`${x}px`,B.style.height=`${S}px`,B.style.transform=Me||ie?`scale(${Me?-1:1}, ${ie?-1:1})`:"",b.clear();let Ct=(U=0,ne=0)=>{let se=ve.radius-Yo;if(se<=0)return"none";let de=[],pe=(te,fe)=>de.push(`${(te-U).toFixed(1)}px ${(fe-ne).toFixed(1)}px`);for(let[te,fe]of[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]])pe(te*x,fe*S);let Be=Math.cos(ve.tilt),ae=Math.sin(ve.tilt);for(let te=0;te<=56;te++){let fe=te/56*Math.PI*2,Ze=((Math.cos(fe)>=0?ve.spine:-ve.spine)+se*Math.cos(fe))/ve.squash,kt=se*Math.sin(fe),Xn=(ve.ox+Be*Ze-ae*kt)*ee,zn=(ve.oy+ae*Ze+Be*kt)*ee;pe(Me?x-Xn:Xn,ie?S-zn:zn)}return`polygon(evenodd, ${de.join(", ")})`},Kt=Yo+we.swell+12,rt="waiting",X=performance.now(),yn=0,_e=0,xn=0,st=1,Ke={gather:k,haze:q},ze=!1,dt=null,je=null,tn=new Set,G=()=>{for(let U of m.cut??[])U.style.clipPath=""},I=()=>{let U=!!dt&&!ve.hasCleared;dt?.skipTransition(),z?.end(),z=null,T(),U&&ze&&(ze=!1,en(1,"content"))},L=U=>{I(),U instanceof PointerEvent&&U.isPrimary&&U.button===0&&S1(U)},Q=()=>{dt=null,je?.cancel(),je=null,G();for(let U of oc)removeEventListener(U,L,!0);p.removeAttribute("data-sweep"),b1(tn),t?.removeAttribute("data-sweep-kept"),rt==="run"&&I()},re=()=>{xn=performance.now(),st=Ke.gather,rt="run"},$e=U=>U.catch(()=>{}).then(()=>{I(),ze=!1,en(0,"content"),requestAnimationFrame(re)}),oe=()=>{rt="turn",z?.still(),en(0,"content"),document.body.appendChild(B),uc(tn),p.setAttribute("data-sweep",""),Ee&&t?.setAttribute("data-sweep-kept","");let U=Promise.resolve(),ne=!1,se=document.startViewTransition(async()=>{U=Promise.resolve().then(o),ne=!await Promise.race([U.then(()=>!0,()=>!0),jo(m1).then(()=>!1)]),ne||(ze=en(1,"revealed"),uc(tn))});dt=se,se.finished.catch(()=>{}).then(Q),se.ready.then(()=>{if(ne){se.skipTransition(),$e(U);return}if(Ee)try{je=p.animate({opacity:[1,0]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"}),je.pause()}catch{}for(let de of oc)addEventListener(de,L,{capture:!0,passive:!0});re()},()=>{$e(U)})},gt=()=>{z?.end(),z=null,V.end(),dt?.skipTransition(),G(),b.lost||b.clear(),B.remove(),El=!1,T()};Promise.all([i,jo(u.gather)]).then(Se).then(()=>{yn=performance.now(),_e=Ke.gather,rt="snap"},gt);let wt=Ee?Math.max(...[Ee.left,Ee.right].flatMap(U=>[Ee.top,Ee.bottom].map(ne=>Math.hypot(U-(Ee.left+Ee.width/2),ne-(Ee.top+Ee.height/2))))):0;return h.drive(()=>{if(!El)return!1;let U=performance.now(),{gather:ne,haze:se}=Ke;if(rt==="waiting"||rt==="snap"){let de=Y((U-X)/(u.gather+u.beat));if(ne=k+Math.max(0,u.hold-k)*pa(de)*de,se=q,rt==="snap"){let pe=Math.max(u.strike,_e),Be=pe>0?u.snap*(1-_e/pe):0,ae=Be>0?Y((U-yn)/Be):1;if(ne=_e+(pe-_e)*y1(ae),se=q+(1-q)*pa(ae),ae>=1)return Ke={gather:ne,haze:se},z?.lean(ne,se),V.to(ne),oe(),!0}}else if(rt==="run"){if(b.lost)return gt(),!1;let de=U-xn,pe=Y(de/(it*1e3)),Be=Math.max(0,1-de/Math.max(1,u.letGo))**2;if(ne=st*Be,se=Math.min(1,st)*Be,pe>=1)return gt(),!1;if(r1(pe,Ge,ce,Ne,we,null,ve),dt){if(ve.hasCleared)I();else if(m.cut){m.cut[0].style.clipPath=Ct();let te=z?.canvas.getBoundingClientRect();m.cut[1].style.clipPath=te?Ct(te.left,te.top):""}je&&(je.currentTime=pa(Y((ve.radius*ee-wt-24)/(.3*S)))*1e3)}let ae=0;for(let te of K)f1(te,ve,Ge,we,ye),!(ye.a<=.002)&&(P.data[ae*3]=ye.x,P.data[ae*3+1]=ye.y,P.data[ae*3+2]=Math.floor(te.size*10)+Math.min(ye.a,.999),ae++);P.count=ae,b.setSize(ce,Ne),b.setBlur(we.blur),b.render(ve,we,s1(pe*it,ce,Ne,0,we.rimPulse),P,{floor:0,gain:1,round:!0,same:!ze,release:ze?Kt:0})}return Ke={gather:ne,haze:se},z?.lean(ne,se),V.to(ne),!0}),!0}var pa=e=>e*e*(3-2*e),y1=e=>1-(1-e)**3,x1=e=>{let t=e.replace("#",""),n=parseInt(t.length===3?t.replace(/./g,"$&$&"):t,16)||0;return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},jo=e=>new Promise(t=>setTimeout(t,e));function S1(e){let t=l=>{if(a(),l.target!==document.documentElement)return;let i=document.elementFromPoint(e.clientX,e.clientY);!(i instanceof HTMLElement)||i===document.documentElement||(l.stopImmediatePropagation(),i.closest("a[href], button, input, select, textarea, summary, [tabindex]")?.focus({preventScroll:!0}),i.click())},n=setTimeout(()=>a(),1500),a=()=>{clearTimeout(n),removeEventListener("click",t,!0)};addEventListener("click",t,!0)}function yS({zone:e,along:t,lag:n,center:a,sideways:l,far:i}){let r=n+e,s=Math.ceil((r+e+1.5*t)/4),d=s*4,h=document.createElement("canvas");h.width=l?s:96,h.height=l?96:s;let m=h.getContext("2d");if(!m)return null;let v=m.createImageData(h.width,h.height);for(let B=0;B<96;B++){let b=Y(((B+.5)/96-a)/.5,-1,1),f=r-n*b*b;for(let p=0;p<s;p++){let x=Y(((p+.5)*4-f+e)/(2*e)),S=i?s-1-p:p;v.data[(l?B*h.width+S:S*h.width+B)*4+3]=Math.round(255*x*x*(3-2*x))}}m.putImageData(v,0,0);let E=h.toDataURL("image/png"),T=new Image;return T.src=E,T.decode?.().catch(()=>{}),{url:E,length:d,crest:r,read:T}}var El=!1,gh=()=>typeof document<"u"&&!document.hidden&&typeof document.startViewTransition=="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches,bh=(e,t,n,a)=>n1(e,{span:t??Math.min(innerWidth,innerHeight),keep:n,soft:w1(n),above:a,skip:n&&(l=>l===n)}),w1=e=>{if(!e?.hasAttribute("data-sweep-keep"))return 0;let t=getComputedStyle(e);return Math.max(0,Math.min(parseFloat(t.paddingTop),parseFloat(t.paddingRight),parseFloat(t.paddingBottom),parseFloat(t.paddingLeft))||0)};function E1(e,t,n,a){let l=n>0&&e instanceof HTMLElement?e:null;if(!l)return{to:u=>{},end:()=>{}};let i=l.getBoundingClientRect(),o={origin:l.style.transformOrigin,transform:l.style.transform};return l.style.transformOrigin=`${t.x-i.left}px ${t.y-i.top}px`,{to:u=>{l.style.transform=`scale(${(1/(1+n*sn.pull*Math.max(0,u-a))).toFixed(4)})`},end:()=>{l.style.transformOrigin=o.origin,l.style.transform=o.transform}}}var Ui=null;function M1({at:e,keep:t,under:n=t,span:a,above:l,tune:i,work:o,change:u,...r}){let s={...In,...i},d=r.from??s.from,h=r.colors!==void 0?r.colors:s.colors,m=Ui;Ui=null;let v=gh()&&!El?ma():null,E=v&&s.look==="wave"?v1():null;if(v&&E)return vS({point:e,keep:t,under:n,span:a,above:l,work:o,change:u,S:s,from:d,colors:h?.length?h:null,taken:m,engine:v,w:E});let T=v&&p1();if(!v||!T)return m?.lean.end(),!1;El=!0;let B=t instanceof HTMLElement?t:null,b=B?.contains(document.activeElement)?document.activeElement:null;B&&(B.inert=!0);let{canvas:f,gl:p,at:x}=T,S=document.documentElement,H=innerWidth,z=innerHeight,k=Math.min(2,devicePixelRatio||1),q=m?.lean.canvas.isConnected?m:null,V=q?q.lean:bh(e,a,t,l),Se=q?.gather??0,J=q?.haze??0,Re=E1(t,e,s.sink,Se),Me=()=>s.beat>0?jo(s.beat):void 0,ie=h?.length?h:null,ee=d==="center",ce=d==="left"||d==="right",Ne=d==="bottom"||d==="right",we=s.wake>0&&!!ie,ge=Math.max(.2,s.linger),it=we?ge:Math.max(.2,Math.sqrt(4.6/s.tight)),K=Math.hypot(Math.max(e.x,H-e.x),Math.max(e.y,z-e.y))/z,P=ee?{start:0,end:K+it}:{start:-.2,end:1+it+s.curve},ve=Y(ce?e.y/z:e.x/H),ye=(U,ne)=>{let se=Ne?1-ne:ne;return ce?[se*H,U*z]:[U*H,se*z]},Ee=(U,ne=0,se=0)=>{let de=P.start+(P.end-P.start)*U,pe=[],Be=(ae,te)=>pe.push(`${(ae-ne).toFixed(1)}px ${(te-se).toFixed(1)}px`);if(ee){let ae=[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]];for(let[te,fe]of ae)Be(te*H,fe*z);for(let te=0;te<=48;te++){let fe=te/48*Math.PI*2;Be(e.x+Math.cos(fe)*de*z,e.y+Math.sin(fe)*de*z)}return`polygon(evenodd, ${pe.join(", ")})`}for(let ae=0;ae<=32;ae++){let te=-.02+1.04*ae/32,fe=Y((te-ve)/.5,-1,1);Be(...ye(te,de-s.curve*fe*fe))}return Be(...ye(1.02,de+3)),Be(...ye(-.02,de+3)),`polygon(${pe.join(", ")})`},ue=ce?H:z,De=ee?0:Math.max(0,s.soft)*.5*ue/Math.sqrt(s.tight),me=De>0?yS({zone:De,along:ue,lag:s.curve*ue,center:ve,sideways:ce,far:Ne}):null,Ge=((ee?K:1+s.curve+De/ue)-P.start)/(P.end-P.start);f.width=Math.round(H*k),f.height=Math.round(z*k),f.style.width=`${H}px`,f.style.height=`${z}px`,p.viewport(0,0,f.width,f.height),p.uniform2f(x.uRes,f.width,f.height),p.uniform1f(x.uTight,s.tight),p.uniform2f(x.uTravel,P.start,P.end),p.uniform1f(x.uHue,T.hue),p.uniform1f(x.uBrightness,S.getAttribute("data-theme")==="dark"?s.dim:s.brightness),p.uniform1f(x.uSwell,s.swell),p.uniform1f(x.uCurve,s.curve),p.uniform1f(x.uCenter,ve),p.uniform1f(x.uFrom,rS.indexOf(d)),p.uniform2f(x.uOrigin,e.x*k,e.y*k),p.uniform1f(x.uEdge,s.edge*k),p.uniform1f(x.uTones,s.tones),p.uniform1f(x.uWake,s.wake*k),p.uniform1f(x.uLine,Math.max(.5,s.line)*k),p.uniform1f(x.uDots,s.dots),p.uniform1f(x.uDpr,k),p.uniform1f(x.uLinger,ge);let Ve=ee&&n?n.getBoundingClientRect():null,Ae=()=>{let U=n?.isConnected?n.getBoundingClientRect():null;if(!n||!U||U.width<=0)return;let ne=Math.min(U.width/2,U.height/2,parseFloat(getComputedStyle(n).borderTopLeftRadius)||0);p.uniform4f(x.uUnder,(U.left+U.width/2)*k,(U.top+U.height/2)*k,U.width/2*k,U.height/2*k),p.uniform1f(x.uUnderR,ne*k)};p.uniform4f(x.uUnder,0,0,0,0),Ve&&Ae();let At=Ve?Math.max(Math.hypot(Ve.left-e.x,Ve.top-e.y),Math.hypot(Ve.right-e.x,Ve.top-e.y),Math.hypot(Ve.left-e.x,Ve.bottom-e.y),Math.hypot(Ve.right-e.x,Ve.bottom-e.y)):0,zt=[(At+24)/(P.end*z),(At+24)/(P.end*z)+.3/P.end].map(U=>Y(U,0,.98)),en=U=>1-pa(Y((U-zt[0])/Math.max(.001,zt[1]-zt[0])));if(p.uniform1f(x.uStops,ie?1:0),ie)for(let U=0;U<4;U++)p.uniform3f(x[`uC${U}`],...x1(ie[U%ie.length]));let{a:Ct,b:Kt,c:rt,d:X}=s.palette;p.uniform3f(x.uPalA,Ct[0],Ct[1],Ct[2]),p.uniform3f(x.uPalB,Kt[0],Kt[1],Kt[2]),p.uniform3f(x.uPalC,rt[0],rt[1],rt[2]),p.uniform3f(x.uPalD,X[0],X[1],X[2]),p.clearColor(0,0,0,0),p.clear(p.COLOR_BUFFER_BIT),document.body.appendChild(f);let yn=s.hold>=s.strike,_e="waiting",xn=performance.now(),st=0,Ke=0,ze=0,dt=1,je=1,tn={gather:Se,haze:J,progress:0,strength:0},G=null,I=[],L=new Set,Q=()=>{G?.skipTransition(),V?.end(),V=null},re=U=>{Q(),U instanceof PointerEvent&&U.isPrimary&&U.button===0&&S1(U)},$e=()=>{G=null;for(let U of I)U.cancel();I=[];for(let U of oc)removeEventListener(U,re,!0);S.removeAttribute("data-sweep"),b1(L),t?.removeAttribute("data-sweep-kept"),_e==="run"&&Q()},oe=()=>{ze=performance.now(),dt=tn.strength,je=tn.gather,_e="run"},gt=()=>{_e="turn",V?.still(),uc(L),S.setAttribute("data-sweep",""),Ve&&t?.setAttribute("data-sweep-kept","");let U=Promise.resolve(),ne=!1,se=document.startViewTransition(async()=>{U=Promise.resolve().then(u),ne=!await Promise.race([U.then(()=>!0,()=>!0),jo(m1).then(()=>!1)]),ne||uc(L)});G=se,se.finished.catch(()=>{}).then($e),se.ready.then(()=>{if(ne){se.skipTransition(),U.catch(()=>{}).then(()=>{Q(),requestAnimationFrame(oe)});return}let de=(te,fe=0,Ze=0)=>{try{let kt=S.animate({clipPath:[Ee(0,fe,Ze),Ee(1,fe,Ze)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:te});kt.pause(),I.push(kt)}catch{}},pe=(te,fe=0,Ze=0)=>{if(!me)return!1;try{let kt=Tl=>{let ba=(P.start+(P.end-P.start)*Tl)*ue-me.crest,Ra=Ne?ue-ba-me.length:ba;return ce?`${(Ra-fe).toFixed(1)}px ${-Ze}px`:`${-fe}px ${(Ra-Ze).toFixed(1)}px`},Xn=ce?`${me.length}px ${z}px`:`${H}px ${me.length}px`,zn=`url("${me.url}")`,cn=S.animate({maskImage:[zn,zn],maskSize:[Xn,Xn],maskRepeat:["no-repeat","no-repeat"],maskPosition:[kt(0),kt(1)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:te});return cn.pause(),I.push(cn),!0}catch{return!1}},Be=(te,fe=0,Ze=0)=>{pe(te,fe,Ze)||de(te,fe,Ze)};Be("::view-transition-old(root)");let ae=V?.canvas.getBoundingClientRect();if(ae&&Be("::view-transition-new(sweep-lean)",ae.left,ae.top),Ve)try{let te=S.animate({opacity:[1,1,0,0],offset:[0,zt[0],zt[1],1]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"});te.pause(),I.push(te)}catch{}for(let te of oc)addEventListener(te,re,{capture:!0,passive:!0});oe()},()=>U.catch(()=>{}).then(()=>{Q(),oe()}))},wt=()=>{V?.end(),V=null,Re.end(),G?.skipTransition(),f.remove(),El=!1,B&&(B.inert=!1,b?.isConnected&&document.activeElement===document.body&&b.focus({preventScroll:!0}))};return Promise.all([o,jo(s.gather)]).then(Me).then(()=>{st=performance.now(),Ke=tn.gather,_e="snap"},wt),v.drive(()=>{if(!El)return!1;let U=performance.now(),{gather:ne,haze:se,progress:de,strength:pe}=tn,Be={along:0,ring:0};if(_e==="waiting"||_e==="snap"){let ae=Y((U-xn)/(s.gather+s.beat));if(ne=Se+Math.max(0,s.hold-Se)*pa(ae)*ae,se=yn?Math.max(J,Math.min(1,ne)):J,pe=(yn?1:.55)*pa(ae),de=s.peek*pa(ae),_e==="snap"){let te=Math.max(s.strike,Ke),fe=te>0?s.snap*(1-Ke/te):0,Ze=fe>0?Y((U-st)/fe):1;ne=Ke+(te-Ke)*y1(Ze),se=J+(1-J)*pa(Ze),pe=Math.max(pe,pa(Ze)),Ze>=1&&gt()}}else if(_e==="run"){let ae=U-ze,te=Y(ae/s.run),fe=Math.max(0,1-ae/s.release)**2;ne=je*fe,se=Math.min(1,je)*fe;let Ze=s.rippleRun>0?Y(ae/s.rippleRun):1;Be={along:sn.peek+(1-sn.peek)*(1-(1-Ze)**2.4),ring:s.ripple*(1-Ze)**1.2*pa(Y(ae/s.ramp))},de=s.peek+(1-s.peek)*(1-(1-te)**2.4),pe=(we?1-pa(Y((te-.7)/.3)):(1-te)**1.2)*(dt+(1-dt)*pa(Y(ae/s.ramp)));for(let kt of I)kt.currentTime=Y(de)*1e3;if(G&&de>=Ge&&Q(),te>=1)return wt(),!1}return tn={gather:ne,haze:se,progress:de,strength:pe},V?.lean(ne,se),Re.to(ne),V?.ripple(Be.along,Be.ring),p.uniform1f(x.uTime,(U-T.born)/1e3),p.uniform1f(x.uProgress,de),p.uniform1f(x.uAlpha,Y(pe*s.alpha,0,1.5)),p.uniform1f(x.uUnderA,_e==="run"?en(de):1),p.uniform1f(x.uDusk,Y(s.dusk)*Y(ne)),Ve&&Ae(),p.clear(p.COLOR_BUFFER_BIT),p.drawArrays(p.TRIANGLE_STRIP,0,4),!0}),!0}function rc(e,t=In.from){let n=e.getBoundingClientRect(),a=t==="center"&&e.matches('[role="slider"]'),l={x:a?n.right-n.height/2:n.left+n.width/2,y:n.top+n.height/2},i=0;for(let d of document.querySelectorAll("[data-sweep-above]"))i=Math.max(i,d.getBoundingClientRect().bottom);let o=i<l.y?i:0,u=t==="top"?{x:l.x,y:o}:t==="bottom"?{x:l.x,y:innerHeight}:t==="left"?{x:0,y:l.y}:t==="right"?{x:innerWidth,y:l.y}:l,r=t==="center"&&i<l.y?(l.y-i)/sn.reach:1/0,s=a&&e.querySelector('[data-glass-slide="disc"]')||e;return{at:u,keep:e.closest("[data-sweep-keep]")??e,under:s,span:Math.min(innerWidth,innerHeight,r),above:o,from:t}}function xS(e,t=In.from){if(typeof window>"u")return()=>{};let n=0,a=0,l=!1,i=[()=>{if(!e?.isConnected)return;let{at:r,keep:s,span:d,above:h}=rc(e,t);t1(r,{span:d??Math.min(innerWidth,innerHeight),keep:s,soft:w1(s),above:h,skip:s&&(m=>m===s)})},()=>{In.look==="wave"&&v1()?null:p1()}],o=()=>{if(l)return;let r=!El&&!Ui&&gh()&&ma()?i.shift():void 0;if(r){try{r()}catch{}i.length&&u()}},u=()=>{typeof requestIdleCallback=="function"?a=requestIdleCallback(o,{timeout:2e3}):n=window.setTimeout(o,120)};return u(),()=>{l=!0,window.clearTimeout(n),a&&typeof cancelIdleCallback=="function"&&cancelIdleCallback(a)}}function T1(e,t=In.from){let n=!1,a=!1,l=null,i=()=>{},o=()=>{},u=typeof window<"u"&&In.warm>0?window.setTimeout(()=>{o=xS(e,t)},In.warm):0,r=()=>{window.clearTimeout(u),o()},s=()=>{l&&Ui===l&&(Ui=null,l.lean.end()),l=null},d=()=>{if(l&&Ui!==l)l=null;else{let T=Y(Number(e.getAttribute("aria-valuenow"))/100||0);if(!l&&T>0&&In.drag>0){let{at:B,keep:b,span:f,above:p}=rc(e,t),x=bh(B,f,b,p);x?l=Ui={lean:x,gather:0,haze:0}:n=!1}if(l&&(T<=0&&!n||!l.lean.canvas.isConnected)&&(s(),n=!1),l){let B=T**Math.max(.05,In.dragCurve);return l.gather=In.drag*B,l.haze=In.dragHaze*B,l.lean.lean(l.gather,l.haze),!0}if(n)return!0}return a=!1},h=()=>{if(n=!0,r(),a||!gh()||El)return;let T=ma();T&&(a=!0,i=T.drive(d))},m=()=>{n=!1},v=["pointerdown","keydown"],E=["pointerup","pointercancel","keyup","blur"];for(let T of v)e.addEventListener(T,h);for(let T of E)e.addEventListener(T,m);return()=>{for(let T of v)e.removeEventListener(T,h);for(let T of E)e.removeEventListener(T,m);r(),i(),s()}}var nt=Fn(wl());/*! Liquid Glass UI components — MIT License — Copyright (c) 2026 Bilal Abdullah Gürşen — https://github.com/bilalgursen/liquid-glass
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */var ga=document,Wo=ga.documentElement,Wt=e=>ga.querySelector(e),sr=()=>Wo.dataset.pack==="liquid"&&!Wo.classList.contains("mobile-ui-mode"),z1=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,SS=e=>{if(!e)return;let t=e.getBoundingClientRect().top+scrollY-64;window.scrollTo({top:t,behavior:"instant"})},Sh=e=>e?.scrollIntoView({behavior:z1()?"auto":"smooth",block:"start"}),wS=()=>["lessons-section","hero-section","progress-dashboard","guide-section","practice-section","quiz-section"].map(t=>ga.getElementById(t)).find(t=>t&&t.offsetParent!==null)??null,ES={edge:30,tones:.15,linger:.3,sink:1,beat:380};function L1({label:e,pending:t,apply:n,target:a}){let l=(0,Ml.useRef)(null);return(0,Ml.useEffect)(()=>{let o=l.current?.querySelector('[role="slider"]');if(o)return T1(o,"center")},[]),(0,nt.jsx)("div",{ref:l,className:"lg-slidebox",children:(0,nt.jsx)(Qb,{size:"xl",fill:!1,resetAfter:1800,pendingLabel:t,successLabel:t,onConfirm:async()=>{let o=l.current?.querySelector('[role="slider"]'),u=()=>n?n():SS(a?.()??null);if(o){let c=getComputedStyle(l.current).getPropertyValue("--c-brand").trim()||getComputedStyle(l.current).getPropertyValue("--lg18-brand").trim(),r=/^#[\da-f]{6}$/i.test(c)?[c,c,c,c]:null,s=new Promise(e=>setTimeout(e,In.gather));if(M1({...rc(o,"center"),under:null,colors:r,tune:ES,work:s,change:u}))return s}await new Promise(r=>setTimeout(r,420)),n?n():Sh(a?.()??null)},children:e})})}var MS=()=>(0,nt.jsx)(L1,{label:"Kaydır, derslere geç",pending:"Açılıyor",target:wS});function D1({label:e,value:t,options:n,onChange:a}){return(0,nt.jsxs)("div",{role:"radiogroup","aria-label":e,"data-glass-host":"",onKeyDown:i=>{let o=i.key==="ArrowRight"||i.key==="ArrowDown"?1:i.key==="ArrowLeft"||i.key==="ArrowUp"?-1:0;if(!o)return;i.preventDefault();let u=(n.findIndex(r=>r.value===t)+o+n.length)%n.length;a(n[u].value),i.currentTarget.querySelectorAll('[role="radio"]')[u].focus()},className:"relative isolate inline-flex max-w-full items-center gap-1 rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08]",children:[(0,nt.jsx)(Jb,{value:t,orientation:"horizontal"}),n.map(i=>{let o=i.value===t;return(0,nt.jsxs)("button",{type:"button",role:"radio","aria-checked":o,tabIndex:o?0:-1,onClick:()=>a(i.value),className:`lg-seg relative inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 font-semibold whitespace-nowrap select-none ${o?"lg-seg-on":""}`,children:[o&&(0,nt.jsx)("span",{"aria-hidden":!0,"data-glass-highlight":"",className:"absolute inset-0 rounded-full bg-white dark:bg-neutral-700 [[data-glass-moving]_&]:opacity-0"}),(0,nt.jsx)("span",{className:"relative z-20",children:i.label})]},i.value)})]})}var vh={yaz:`using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Merhaba KTÜ!");
        Console.ReadLine();
    }
}`,oku:`using System;

class Program
{
    static void Main()
    {
        Console.Write("Bir sayı gir: ");
        int sayi = Convert.ToInt32(Console.ReadLine());
        Console.WriteLine("Karesi: " + sayi * sayi);
    }
}`,karar:`using System;

class Program
{
    static void Main()
    {
        int not = 72;

        if (not >= 50)
            Console.WriteLine("Geçti");
        else
            Console.WriteLine("Kaldı");
    }
}`},TS=/("[^"]*")|\b(using|class|static|void|int|if|else|new)\b|\b(\d+)\b|\b(Console|Convert|Program|System)\b/g;function RS({text:e}){let t=[],n=0;for(let a of e.matchAll(TS)){t.push(e.slice(n,a.index));let l=a[1]?"str":a[2]?"kw":a[3]?"num":"type";t.push((0,nt.jsx)("span",{className:`lg-t-${l}`,children:a[0]},a.index)),n=a.index+a[0].length}return t.push(e.slice(n)),(0,nt.jsx)(nt.Fragment,{children:t})}function AS(){let[e,t]=(0,Ml.useState)("yaz"),[n,a]=(0,Ml.useState)(!1);return(0,nt.jsxs)(nt.Fragment,{children:[(0,nt.jsx)("div",{className:"lg-codetabs",children:(0,nt.jsx)(D1,{label:"Örnek seç",value:e,onChange:t,options:[{value:"yaz",label:"Yazdır"},{value:"oku",label:"Veri al"},{value:"karar",label:"Karar"}]})}),(0,nt.jsxs)("div",{className:"lg-code",children:[(0,nt.jsxs)("div",{className:"lg-code-bar",children:[(0,nt.jsx)("span",{children:"Program.cs"}),(0,nt.jsx)("button",{type:"button",onClick:async()=>{try{await navigator.clipboard.writeText(vh[e])}catch{let i=ga.createElement("textarea");i.value=vh[e],ga.body.append(i),i.select(),ga.execCommand("copy"),i.remove()}a(!0),setTimeout(()=>a(!1),1500)},children:n?"Kopyalandı":"Kopyala"})]}),(0,nt.jsx)("pre",{children:(0,nt.jsx)("code",{children:(0,nt.jsx)(RS,{text:vh[e]})})})]})]})}function CS(){let e=()=>Wo.classList.contains("light")?"light":"dark",[t,n]=(0,Ml.useState)(e);return(0,Ml.useEffect)(()=>{let a=new MutationObserver(()=>n(e()));return a.observe(Wo,{attributes:!0,attributeFilter:["class"]}),()=>a.disconnect()},[]),(0,nt.jsx)(D1,{label:"Görünüm",value:t,onChange:a=>{a!==e()&&Wt(`[data-liquid-mode="${a}"]`)?.click()},options:[{value:"dark",label:"Koyu"},{value:"light",label:"Açık"}]})}var wh=[];function zS(){wh=[["#lg-slide",(0,nt.jsx)(MS,{})],["#lg-codepanel",(0,nt.jsx)(AS,{})],["#lg-mode",(0,nt.jsx)(CS,{})]].flatMap(([t,n])=>{let a=Wt(t);if(!a)return[];let l=(0,Th.createRoot)(a);return l.render(n),[l]})}function LS(){wh.forEach(e=>e.unmount()),wh=[]}window.__lg={announce(e,t){let n=(0,Th.createRoot)(e);return n.render((0,nt.jsx)(L1,{label:"Kaydır, temayı dene",pending:"Uygulanıyor",apply:t})),()=>setTimeout(()=>n.unmount(),0)},mountSlide(e,o){let n=(0,Th.createRoot)(e);return n.render((0,nt.jsx)(L1,o)),()=>setTimeout(()=>n.unmount(),0)},mountTabs(e,o){let n=(0,Th.createRoot)(e),S=null;function W(){let[v,sv]=(0,Ml.useState)(o.initial);return S=sv,(0,nt.jsx)(D1,{label:o.label,value:v,options:o.options,onChange:x=>{sv(x),o.onSelect&&o.onSelect(x)}})}return n.render((0,nt.jsx)(W,{})),{setValue:x=>S&&S(x),unmount:()=>setTimeout(()=>n.unmount(),0)}}};var Eh=new WeakSet,Mh="IntersectionObserver"in window?new IntersectionObserver(e=>{for(let t of e){if(!t.isIntersecting||Eh.has(t.target))continue;Eh.add(t.target),Mh.unobserve(t.target);let n=t.target,a=Number(n.dataset.n??n.textContent)||0;if(z1()||!a){n.textContent=String(a);continue}let l=performance.now(),i=o=>{let u=Math.min(1,(o-l)/1400);n.textContent=String(Math.round(a*(1-Math.pow(1-u,4)))),u<1&&requestAnimationFrame(i)};requestAnimationFrame(i)}},{threshold:.6}):null,yh=(e,t)=>{e&&(e.dataset.n=String(t),Eh.has(e)?e.textContent=String(t):Mh?(e.textContent="0",Mh.observe(e)):e.textContent=String(t))},ii=(e,t,n)=>{let a=ga.createElement(e);return t&&(a.className=t),n!==void 0&&(a.textContent=n),a},Qo=e=>Wt(e)?.textContent?.replace(/\s+/g," ").trim()??"",DS=(e,t)=>{let n=Wt(e);n&&n.textContent!==t&&(n.textContent=t)},R1="";function _S(){if(!sr())return;DS("#lg-h1",`${Qo("#hero-greeting")} ${Qo("#hero-user-name")}.`);let t=[...ga.querySelectorAll("#lessons-container > article")].map(s=>({card:s,title:s.querySelector("h3")?.textContent?.trim()??"Ders"})),n=Number(Qo("#quiz-score-display").split("/")[1])||0,a=ga.querySelectorAll("#practice-tabs .practice-tab").length;yh(Wt("#lg-n1"),t.length),yh(Wt("#lg-n2"),n),yh(Wt("#lg-n3"),a);let l=t.map(s=>`${s.card.dataset.lessonId}:${s.title}`).join("|"),i=t.some((s,d)=>ga.querySelectorAll("#lg-side button")[d]?.lgCard!==s.card);if(l!==R1||i){R1=l;for(let s of["#lg-names","#lg-side","#lg-foot-lessons"]){let d=Wt(s);if(d){d.replaceChildren(),s==="#lg-side"&&d.append(ii("p","lg-side-head","Bu haftanın konuları")),s==="#lg-foot-lessons"&&d.append(ii("p","lg-foot-head","Dersler"));for(let h of t){let m=ii("button","",h.title);m.type="button",m.lgCard=h.card,m.onclick=()=>Sh(h.card),d.append(m)}if(s==="#lg-names"){let h=ii("button","lg-all","Tüm dersler →");h.type="button",h.onclick=()=>Sh(Wt("#lessons-section")),d.append(h)}}}}let o=[Qo("#hero-week-badge"),Qo("#home-exam-title")&&`Sıradaki sınav: ${Qo("#home-exam-title")}`,"Ctrl K ile her şeyi ara","WEB UI 17","Sitede takılma olursa Ayarlar → Sade Mod’u aç"].filter(Boolean),u=o.join("|"),r=Wt("#lg-band-track");r&&r.dataset.key!==u&&(r.dataset.key=u,r.replaceChildren(...[0,1].map(()=>{let s=ii("span","lg-band-half");for(let d of[...o,...o])s.append(ii("span","",d),ii("i",""));return s})))}var xh=!1,A1=()=>{xh||(xh=!0,requestAnimationFrame(()=>{xh=!1,_S()}))};function C1(){if(!sr())return;Wo.classList.toggle("lg-scrolled",scrollY>8);let e=null;ga.querySelectorAll("#lg-side button").forEach(t=>{t.removeAttribute("aria-current");let n=t.lgCard;(!e||n.getBoundingClientRect().top<=180)&&(e=t)}),e?.setAttribute("aria-current","true")}function BS(){let e=Wt("#nav-links");if(!e)return;let t=ii("i","lg-hl");t.setAttribute("aria-hidden","true"),e.prepend(t);let n=!1,a=i=>{if(!sr())return;let o=i.target.closest("#nav-links > a, #nav-links > button, #nav-links > .nav-dd");if(!o)return;let u=o.getBoundingClientRect(),r=e.getBoundingClientRect();t.style.transitionProperty=n?"translate, width, opacity":"opacity",t.style.translate=`${u.left-r.left-e.clientLeft}px 0`,t.style.width=`${u.width}px`,t.style.opacity="1",n=!0},l=()=>{t.style.opacity="0",n=!1};e.addEventListener("pointerover",a),e.addEventListener("focusin",a),e.addEventListener("pointerleave",l),e.addEventListener("focusout",l)}function OS(){let e=Wt(".lg-hero");e&&e.addEventListener("pointermove",t=>{if(!sr())return;let n=e.getBoundingClientRect();e.style.setProperty("--lx",`${t.clientX-n.left}px`),e.style.setProperty("--ly",`${t.clientY-n.top}px`)})}function US(){BS(),OS();let e=Wt(".footer-ktu-logo"),t=Wt("#lg-foot-logo");e&&t&&(t.src=e.dataset.ktuLogoOriginal||e.src),ga.querySelectorAll("[data-lg-go]").forEach(i=>i.addEventListener("click",()=>{let o=i.dataset.lgGo;o==="exams"?Wt("#nav-exams-btn")?.click():o==="search"?Wt("#search-btn")?.click():o==="settings"?Wt("#open-settings-btn")?.click():Wt(`.nav-home-link[data-home-scroll="${o}"]`)?.click()}));let n=new MutationObserver(A1);for(let i of["#lessons-container","#hero-greeting","#hero-user-name","#hero-week-badge","#home-exam-title","#quiz-score-display","#practice-tabs", "#prep-test-score", "#prep-task-completed"]){let o=Wt(i);o&&n.observe(o,{childList:!0,characterData:!0,subtree:i!=="#lessons-container"})}let a=!1,l=()=>{let i=sr();i!==a&&(a=i,i?(zS(),A1(),C1()):(LS(),Wo.classList.remove("lg-scrolled")))};new MutationObserver(l).observe(Wo,{attributes:!0,attributeFilter:["data-pack","class"]}),addEventListener("scroll",C1,{passive:!0}),l()}US();})();

// ---------------------------------------------------------------------
        // 1. FIREBASE YAPILANDIRMASI (keys-ea0eb Projesi)
        // ---------------------------------------------------------------------
        const firebaseConfig = {
            apiKey: "AIzaSyDzbjOdFsP3LX_OvM7oY8m7adx6qSZ7HUQ",
            authDomain: "keys-ea0eb.firebaseapp.com",
            projectId: "keys-ea0eb",
            storageBucket: "keys-ea0eb.firebasestorage.app",
            messagingSenderId: "345672738088",
            appId: "1:345672738088:web:e0357527cfe2e5266c1c1d",
            measurementId: "G-PM3WGFRE0L"
        };

        let db = null;
        let auth = null;
        let licenseAuth = null;
        let licenseAuthInitialized = false;
        let licenseAuthReady = Promise.resolve();
        try {
            const fbApp = initializeApp(firebaseConfig);
            db = getFirestore(fbApp);
            auth = getAuth(fbApp);
            const licenseAuthApp = initializeApp(firebaseConfig, "license-account");
            licenseAuth = getAuth(licenseAuthApp);
            licenseAuthReady = licenseAuth.authStateReady().finally(() => {
                licenseAuthInitialized = true;
            });
        } catch (err) {
            licenseAuthInitialized = true;
            console.error("Firebase başlatma hatası:", err);
        }

        const VALID_KEY_COUNT = 25;

        // Saf JS SHA-256 Yedeği
        function sha256Fallback(ascii) {
            const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
            const maxWord = Math.pow(2, 32);
            let result = '';
            const words = [];
            const asciiBitLength = ascii.length * 8;
            const hash = [];
            const k = [];
            let primeCounter = 0;
            const isComposite = {};
            for (let candidate = 2; primeCounter < 64; candidate++) {
                if (!isComposite[candidate]) {
                    for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                    hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
                    k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
                }
            }
            ascii += '\x80';
            while ((ascii.length % 64) - 56) ascii += '\x00';
            for (let i = 0; i < ascii.length; i++) {
                const j = ascii.charCodeAt(i);
                words[i >> 2] |= j << (((3 - i) % 4) * 8);
            }
            words[words.length] = (asciiBitLength / maxWord) | 0;
            words[words.length] = asciiBitLength;
            for (let j = 0; j < words.length;) {
                const w = words.slice(j, (j += 16));
                const oldHash = hash.slice(0);
                for (let i = 0; i < 64; i++) {
                    const w15 = w[i - 15], w2 = w[i - 2];
                    const a = hash[0], e = hash[4];
                    const temp1 = hash[7]
                        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                        + ((e & hash[5]) ^ ((~e) & hash[6]))
                        + k[i]
                        + (w[i] = i < 16 ? w[i] : (
                            w[i - 16]
                            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                            + w[i - 7]
                            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                        ) | 0);
                    const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                    hash.unshift((temp1 + temp2) | 0);
                    hash[4] = (hash[4] + temp1) | 0;
                    hash.pop();
                }
                for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
            }
            for (let i = 0; i < 8; i++) {
                for (let j = 3; j + 1; j--) {
                    const b = (hash[i] >> (j * 8)) & 255;
                    result += (b < 16 ? '0' : '') + b.toString(16);
                }
            }
            return result;
        }

        async function sha256Hex(text) {
            try {
                if (window.crypto && window.crypto.subtle) {
                    const data = new TextEncoder().encode(text);
                    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
                    return Array.from(new Uint8Array(hashBuffer))
                        .map(b => b.toString(16).padStart(2, "0"))
                        .join("");
                }
            } catch (e) {}
            return sha256Fallback(text);
        }

        const DEVICE_ID_KEY = "ktu_csharp_device_uid_v1";
        let volatileDeviceId = "";
        function getDeviceId() {
            try {
                let id = localStorage.getItem(DEVICE_ID_KEY);
                if (!id) {
                    id = "dev_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
                    localStorage.setItem(DEVICE_ID_KEY, id);
                }
                return id;
            } catch (e) {
                if (volatileDeviceId) return volatileDeviceId;
                const cryptoApi = window.crypto;
                if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
                    volatileDeviceId = "dev_anon_" + cryptoApi.randomUUID().replace(/-/g, "");
                } else if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
                    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
                    volatileDeviceId = "dev_anon_" + Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
                } else {
                    throw new Error("Secure random generation is unavailable.");
                }
                return volatileDeviceId;
            }
        }

        let CLOUD_TEMP_KEYS = {}; // { [hash]: { codeLabel, maxUses, durationHours, usedCount, usedDevices, active, createdAtMs } }

        async function requestContentApi(payload) {
            let response;
            let idToken = "";
            try {
                await licenseAuthReady;
                if (licenseAuth && licenseAuth.currentUser) {
                    idToken = await licenseAuth.currentUser.getIdToken();
                }
            } catch (error) {
                console.error("Google oturum anahtarı alınamadı:", error);
                return { ok: false, status: 0, message: "Google oturumu doğrulanamadı. Tekrar giriş yapmayı dene." };
            }
            try {
                const headers = { "Content-Type": "application/json" };
                if (idToken) headers.Authorization = `Bearer ${idToken}`;
                response = await fetch("/api/content", {
                    method: "POST",
                    headers,
                    cache: "no-store",
                    body: JSON.stringify(payload)
                });
            } catch (error) {
                console.error("Lisans API isteği başarısız:", error);
                return { ok: false, status: 0, message: "Lisans servisine ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene." };
            }

            let result;
            try {
                result = await response.json();
            } catch (error) {
                console.error("Lisans API yanıtı okunamadı:", error);
                return { ok: false, status: response.status, message: "Lisans servisinden geçersiz yanıt alındı." };
            }

            if (!response.ok) {
                return {
                    ok: false,
                    status: response.status,
                    message: response.status === 429
                        ? "Çok fazla deneme yaptınız, 1 dakika sonra tekrar deneyin."
                        : response.status === 403 && !payload.examToken
                            ? "Çok fazla başarısız deneme nedeniyle erişiminiz 24 saat engellendi."
                            : result.error || "Lisans doğrulanamadı."
                };
            }
            return result;
        }

        async function requestProgressApi(method, progress, user) {
            if (!user) throw new Error("Google ile giriş yapmanız gerekiyor.");
            await licenseAuthReady;
            const idToken = await user.getIdToken();
            if (!licenseAuth || licenseAuth.currentUser?.uid !== user.uid) {
                throw new Error("Google oturumu değişti; eşitleme tekrar denenmeli.");
            }

            const response = await fetch("/api/progress", {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`
                },
                cache: "no-store",
                ...(method === "PUT" ? { body: JSON.stringify({ progress }) } : {})
            });
            let result;
            try {
                result = await response.json();
            } catch (error) {
                throw new Error("İlerleme servisi geçersiz yanıt verdi.", { cause: error });
            }
            if (!response.ok || result.ok !== true) {
                const error = new Error(result.error || "İlerleme verisi eşitlenemedi.");
                error.status = response.status;
                throw error;
            }
            return result;
        }

        async function verifyAndConsumeKey(rawInput) {
            if (!String(rawInput || "").trim()) {
                return { ok: false, message: "Lütfen bir güvenlik anahtarı gir." };
            }

            return requestContentApi({
                licenseKey: rawInput,
                deviceId: getDeviceId(),
                userName: String(state.userName || "").slice(0, 40),
                deviceHint: navigator.platform || "web"
            });
        }

        // ---------------------------------------------------------------------
        // 3. UYGULAMA DURUMU (STATE) VE KALICILIK
        // ---------------------------------------------------------------------
        const STATE_STORAGE_KEY = "ktu_csharp_notes_state_v3";
        const UNLOCK_STORAGE_KEY = "ktu_csharp_notes_unlocked_v3";
        const FINAL_PREP_STORAGE_KEY = "ktu_final_prep_v1";
        const STUDY_KEY = "ktu_study_v16";
        const USER_NOTES_STORAGE_KEY = "ktu_csharp_user_notes_v2";
        const LEGACY_USER_NOTES_STORAGE_KEY = "ktu_csharp_user_notes_v1";

        const ACCENT_THEMES = {
            sky:     { main: "#38bdf8", rgb: "56, 189, 248",  sec: "#818cf8" },
            emerald: { main: "#34d399", rgb: "52, 211, 153",  sec: "#2dd4bf" },
            violet:  { main: "#a78bfa", rgb: "167, 139, 250", sec: "#f472b6" },
            amber:   { main: "#fbbf24", rgb: "251, 191, 36",  sec: "#fb923c" },
            rose:    { main: "#fb7185", rgb: "251, 113, 133", sec: "#c084fc" },
            cyan:    { main: "#22d3ee", rgb: "34, 211, 238",  sec: "#38bdf8" },
            lime:    { main: "#a3e635", rgb: "163, 230, 53",  sec: "#34d399" },
            orange:  { main: "#fb923c", rgb: "251, 146, 60",  sec: "#f43f5e" },
            fuchsia: { main: "#e879f9", rgb: "232, 121, 249", sec: "#818cf8" },
            white:   { main: "#f8fafc", rgb: "248, 250, 252", sec: "#cbd5e1" }
        };

        let state = {
            authorized: false,
            guestMode: false,
            demoMode: false,
            googleLinked: false,
            googleLinkPromptDismissed: false,
            isTempLicense: false,
            tempExpiresAt: 0,
            tempKeyHash: "",
            usedTempKeyHashes: [],
            userName: "",
            wideMode: false,
            studyTimerEnabled: true,
            theme: "dark",
            accent: "sky",
            lastAccent: "sky",
            showExamCountdown: true,
            popupsEnabled: true,
            simpleMode: false,
            blur: 20,
            glassOpacity: 3,
            fontScale: 100,
            fxEnabled: true,
            cursorStyle: "halo",
            completedLessons: [],
            quizAnswers: {},
            completedTasks: [],
            weeklyProgress: {},
            favoriteLessons: [],
            courseProgressResetAt: 0,
            progressItemChanges: { lessons: {}, favorites: {} },
            uiSounds: false,
            completionSounds: false,
            homepageOrder: ["hero-section", "progress-dashboard", "favorites-section", "home-exam-countdown-card", "guide-section", "lessons-section", "practice-section", "quiz-section"],
            homepageHidden: [],
            readNotifications: [],
            pack: "liquid",
            iosMode: "dark",
            jellykitMode: "dark",
            liquidMode: "dark",
            liquidAccent: "#3291ff",
            liquidBlurLevel: DEFAULT_LIQUID_BLUR,
            liquidTransparency: DEFAULT_LIQUID_TRANSPARENCY,
            v18ThemeMigrated: true,
            mobileUiPref: "auto",
            mobileUiMode: false,
            mobileRecommendDismissed: false,
            customThemes: [],
            customThemeId: ""
        };

        const CLASSIC_PACK_IDS = new Set(["classic", "", "terminal", "sunset", "ocean", "forest", "paper", "sakura"]);
        function isClassicPack(p) {
            return CLASSIC_PACK_IDS.has(String(p ?? ""));
        }

        function detectMobileDevice() {
            try {
                if (navigator.userAgentData && typeof navigator.userAgentData.mobile === "boolean" && navigator.userAgentData.mobile) {
                    return true;
                }
                const ua = navigator.userAgent || "";
                if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) {
                    return true;
                }
                const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
                const minEdge = Math.min(window.screen?.width || 9999, window.screen?.height || 9999, window.innerWidth || 9999);
                if (coarse && (navigator.maxTouchPoints || 0) > 1 && minEdge <= 840) {
                    return true;
                }
            } catch (e) {}
            return false;
        }

        // Adın her kelimesinin ilk harfini büyütür (Türkçe kurallarıyla: i → İ, ı → I)
        function formatUserName(name) {
            return String(name || "").trim().replace(/(^|\s)(\S)/g, (m, space, ch) => space + ch.toLocaleUpperCase("tr-TR"));
        }

        function loadState() {
            try {
                const raw = localStorage.getItem(STATE_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === "object") {
                        state = { ...state, ...parsed };
                        // Daha önce küçük harfle kaydedilmiş adları da düzelt
                        state.userName = formatUserName(state.userName);
                        // Yeni varsayılan tema LiquidGlass: eski varsayılan boş temayı bir kez LiquidGlass'a taşı
                        if (!parsed.v18ThemeMigrated) {
                            if (!parsed.pack || parsed.pack === "") state.pack = "liquid";
                            state.v18ThemeMigrated = true;
                        }
                    }
                }
                if (localStorage.getItem(UNLOCK_STORAGE_KEY) === "true") {
                    state.authorized = true;
                    state.guestMode = false;
                }
                demoMode = state.authorized && state.demoMode === true;
                if (!Array.isArray(state.usedTempKeyHashes)) state.usedTempKeyHashes = [];
                // v13.1'deki eski paketleri Klasik Neon Stüdyo altına taşı
                if (state.pack === "space") { state.pack = "classic"; saveState(); }
                if (state.pack === "white") {
                    state.pack = "classic";
                    state.accent = "white";
                    saveState();
                }
                if (state.pack === "") state.pack = "classic";
                const validPacks = new Set(["liquid", "ios", "jellykit", "custom", "classic", "terminal", "sunset", "ocean", "forest", "paper", "sakura"]);
                if (!validPacks.has(state.pack)) state.pack = "liquid";
                checkTempLicenseExpiry(false);
                if (!ACCENT_THEMES[state.accent]) state.accent = "sky";
                if (!["halo", "focus", "spotlight", "trail", "dot", "orbit", "crosshair", "diamond", "pulse"].includes(state.cursorStyle)) state.cursorStyle = "halo";
                if (!Array.isArray(state.completedLessons)) state.completedLessons = [];
                if (!state.quizAnswers || typeof state.quizAnswers !== "object") state.quizAnswers = {};
                if (!Array.isArray(state.completedTasks)) state.completedTasks = [];
                if (!state.weeklyProgress || typeof state.weeklyProgress !== "object" || Array.isArray(state.weeklyProgress)) state.weeklyProgress = {};
                if (!Array.isArray(state.favoriteLessons)) state.favoriteLessons = [];
                if (!Number.isFinite(state.courseProgressResetAt)) state.courseProgressResetAt = 0;
                if (!progressIsRecord(state.progressItemChanges)) state.progressItemChanges = { lessons: {}, favorites: {} };
                if (!progressIsRecord(state.progressItemChanges.lessons)) state.progressItemChanges.lessons = {};
                if (!progressIsRecord(state.progressItemChanges.favorites)) state.progressItemChanges.favorites = {};
                if (!Array.isArray(state.homepageHidden)) state.homepageHidden = [];
                const validHomeSections = ["hero-section", "progress-dashboard", "favorites-section", "home-exam-countdown-card", "guide-section", "lessons-section", "practice-section", "quiz-section"];
                const savedOrder = Array.isArray(state.homepageOrder) ? state.homepageOrder.filter(id => validHomeSections.includes(id)) : [];
                state.homepageOrder = [...new Set([...savedOrder, ...validHomeSections])];
                state.homepageHidden = state.homepageHidden.filter(id => validHomeSections.includes(id));
                state.uiSounds = !!state.uiSounds;
                state.completionSounds = !!state.completionSounds;
                state.googleLinked = state.googleLinked === true;
                state.googleLinkPromptDismissed = state.googleLinkPromptDismissed === true;
                if (!Array.isArray(state.readNotifications)) state.readNotifications = [];
                if (!["dark", "light"].includes(state.jellykitMode)) state.jellykitMode = "dark";
                if (!["dark", "light"].includes(state.liquidMode)) state.liquidMode = "dark";
                if (!/^#[0-9a-f]{6}$/i.test(String(state.liquidAccent || ""))) state.liquidAccent = "#3291ff";
                if (!["dark", "light"].includes(state.iosMode)) state.iosMode = "dark";
                if (!["auto", "on", "off"].includes(state.mobileUiPref)) state.mobileUiPref = "auto";
                state.mobileRecommendDismissed = !!state.mobileRecommendDismissed;
                // Mobil cihazlarda varsayılan olarak açık, masaüstünde her zaman kilitli/kapalı
                state.mobileUiMode = detectMobileDevice() ? (state.mobileUiPref !== "off") : false;
                if (state.mobileUiMode) state.wideMode = false;
                if (!Array.isArray(state.customThemes)) state.customThemes = [];
                state.customThemes = state.customThemes.filter((t) => t && typeof t.id === "string" && typeof t.name === "string");
                if (typeof state.customThemeId !== "string") state.customThemeId = "";
            } catch (e) {
                console.warn("Yerel durum okunamadı:", e);
            }
        }

        function saveState(skipProgressSync = false) {
            try {
                state.demoMode = demoMode;
                localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
                if (state.authorized) {
                    localStorage.setItem(UNLOCK_STORAGE_KEY, "true");
                } else {
                    localStorage.removeItem(UNLOCK_STORAGE_KEY);
                }
            } catch (e) {
                console.warn("Yerel durum kaydedilemedi:", e);
            }
            if (!skipProgressSync) scheduleProgressSync();
        }

        let progressSyncUid = "";
        let progressSyncReady = false;
        let progressSyncPromise = null;
        let progressSyncTimer = null;
        let progressSyncRetryTimer = null;
        let progressSyncGeneration = 0;
        let progressSyncLastSynced = "";
        let progressSyncErrorNotified = false;

        function progressIsRecord(value) {
            return value !== null && typeof value === "object" && !Array.isArray(value);
        }

        function progressReadStorage(key, fallback) {
            try {
                const value = JSON.parse(localStorage.getItem(key) || "null");
                return progressIsRecord(value) ? value : fallback;
            } catch (error) {
                console.warn(`Yerel ilerleme okunamadı (${key}):`, error);
                return fallback;
            }
        }

        function progressCleanArray(value) {
            if (!Array.isArray(value)) return [];
            return [...new Set(value.slice(0, 5000).filter((item) =>
                (typeof item === "string" && item.length <= 200) ||
                (typeof item === "number" && Number.isFinite(item))
            ))];
        }

        function progressCleanMap(value, transform = (item) => {
            if (typeof item === "string") return item.slice(0, 500);
            if (typeof item === "number" && Number.isFinite(item)) return item;
            if (typeof item === "boolean" || item === null) return item;
            return undefined;
        }, maxEntries = 5000) {
            if (!progressIsRecord(value)) return {};
            return Object.entries(value).slice(0, maxEntries).reduce((result, [key, item]) => {
                if (!key || key.length > 150 || ["__proto__", "constructor", "prototype"].includes(key)) return result;
                const clean = transform(item);
                if (clean !== undefined) result[key] = clean;
                return result;
            }, {});
        }

        function progressCleanHtml(value) {
            const template = document.createElement("template");
            template.innerHTML = typeof value === "string" ? value.slice(0, 150000) : "";
            const allowedTags = new Set(["B", "STRONG", "I", "EM", "U", "S", "UL", "OL", "LI", "P", "DIV", "BR", "BLOCKQUOTE", "SPAN"]);
            const cleanChildren = (parent) => {
                Array.from(parent.childNodes).forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        if (!allowedTags.has(node.tagName)) {
                            node.replaceWith(document.createTextNode(node.textContent || ""));
                            return;
                        }
                        Array.from(node.attributes).forEach((attribute) => node.removeAttribute(attribute.name));
                        cleanChildren(node);
                    } else if (node.nodeType !== Node.TEXT_NODE) {
                        node.remove();
                    }
                });
            };
            cleanChildren(template.content);
            return template.innerHTML;
        }

        function progressCleanNotes(value) {
            const notes = Array.isArray(value) ? value : [];
            return notes.slice(0, 200).filter((note) =>
                progressIsRecord(note) && typeof note.id === "string" && note.id.length > 0
            ).map((note) => ({
                id: note.id.slice(0, 100),
                title: typeof note.title === "string" ? note.title.slice(0, 200) : "",
                html: progressCleanHtml(note.html),
                updated: Number.isFinite(note.updated) ? note.updated : 0
            }));
        }

        function progressCleanDeletedNotes(value) {
            return Array.isArray(value) ? value.slice(-2000).filter((item) =>
                progressIsRecord(item) && typeof item.id === "string" && Number.isFinite(item.deletedAt)
            ).map((item) => ({ id: item.id.slice(0, 100), deletedAt: item.deletedAt })) : [];
        }

        function progressCleanItemChanges(value) {
            const data = progressIsRecord(value) ? value : {};
            const cleanChanges = (changes) => {
                return progressCleanMap(changes, (change) => {
                    if (!progressIsRecord(change) || typeof change.value !== "boolean") return undefined;
                    return {
                        value: change.value,
                        updated: Number.isFinite(change.updated) ? change.updated : 0
                    };
                });
            };
            return {
                lessons: cleanChanges(data.lessons),
                favorites: cleanChanges(data.favorites)
            };
        }

        function progressNormalize(value) {
            const data = progressIsRecord(value) ? value : {};
            const course = progressIsRecord(data.course) ? data.course : {};
            const finalPrep = progressIsRecord(data.finalPrep) ? data.finalPrep : {};
            const notesData = progressIsRecord(data.notes) ? data.notes : {};
            const study = progressIsRecord(data.study) ? data.study : {};
            const notes = progressCleanNotes(notesData.notes);
            const deletedNotes = progressCleanDeletedNotes(notesData.deleted);
            const active = typeof notesData.active === "string" && notes.some((note) => note.id === notesData.active)
                ? notesData.active
                : notes[0]?.id || null;
            const weeklyProgress = {};

            if (progressIsRecord(course.weeklyProgress)) {
                Object.entries(course.weeklyProgress).slice(0, 100).forEach(([weekId, week]) => {
                    if (!progressIsRecord(week) || !/^[A-Za-z0-9_-]{1,80}$/.test(weekId)) return;
                    weeklyProgress[weekId] = {
                        quizAnswers: progressCleanMap(week.quizAnswers),
                        completedTasks: progressCleanArray(week.completedTasks)
                    };
                });
            }

            return {
                course: {
                    completedLessons: progressCleanArray(course.completedLessons),
                    completedTasks: progressCleanArray(course.completedTasks),
                    quizAnswers: progressCleanMap(course.quizAnswers),
                    weeklyProgress,
                    favoriteLessons: progressCleanArray(course.favoriteLessons),
                    resetAt: Number.isFinite(course.resetAt) ? course.resetAt : 0,
                    itemChanges: progressCleanItemChanges(course.itemChanges)
                },
                finalPrep: {
                    answers: progressCleanMap(finalPrep.answers),
                    drafts: progressCleanMap(finalPrep.drafts, (draft) =>
                        typeof draft === "string" ? draft.slice(0, 80000) : undefined
                    ),
                    completed: progressCleanArray(finalPrep.completed),
                    answersResetAt: Number.isFinite(finalPrep.answersResetAt) ? finalPrep.answersResetAt : 0
                },
                notes: { notes, active, deleted: deletedNotes },
                study: {
                    cleared: progressCleanMap(study.cleared, (cleared) => typeof cleared === "boolean" ? cleared : undefined),
                    bug: progressCleanMap(study.bug, (entry) => {
                        if (!progressIsRecord(entry)) return undefined;
                        const level = typeof entry.l === "string" || typeof entry.l === "boolean" ||
                            (typeof entry.l === "number" && Number.isFinite(entry.l)) || entry.l === null
                            ? typeof entry.l === "string" ? entry.l.slice(0, 500) : entry.l
                            : undefined;
                        return {
                            r: typeof entry.r === "string" ? entry.r.slice(0, 20) : "",
                            ...(level !== undefined ? { l: level } : {})
                        };
                    })
                }
            };
        }

        function readLocalProgressSnapshot() {
            const storedNotes = progressReadStorage(USER_NOTES_STORAGE_KEY, null);
            let notes = storedNotes && Array.isArray(storedNotes.notes) ? storedNotes : null;
            if (!notes) {
                let legacyText = "";
                try { legacyText = localStorage.getItem(LEGACY_USER_NOTES_STORAGE_KEY) || ""; }
                catch (error) { console.warn("Eski kişisel notlar okunamadı:", error); }
                if (legacyText) {
                    const escaped = document.createElement("div");
                    escaped.textContent = legacyText;
                    notes = {
                        active: "legacy-v1",
                        notes: [{
                            id: "legacy-v1",
                            title: legacyText.trim().split("\n")[0].slice(0, 28) || "Yeni not",
                            html: escaped.innerHTML.replace(/\n/g, "<br>"),
                            updated: 0
                        }]
                    };
                }
            }
            return progressNormalize({
                course: {
                    completedLessons: state.completedLessons,
                    completedTasks: state.completedTasks,
                    quizAnswers: state.quizAnswers,
                    weeklyProgress: state.weeklyProgress,
                    favoriteLessons: state.favoriteLessons,
                    resetAt: state.courseProgressResetAt,
                    itemChanges: state.progressItemChanges
                },
                finalPrep: progressReadStorage(FINAL_PREP_STORAGE_KEY, {}),
                notes: notes || { notes: [], active: null },
                study: progressReadStorage(STUDY_KEY, {})
            });
        }

        function mergeProgressSnapshots(localValue, cloudValue) {
            const local = progressNormalize(localValue);
            const cloud = progressNormalize(cloudValue);
            const mergeMaps = (localMap, cloudMap) => ({ ...cloudMap, ...localMap });
            const mergeArrays = (localArray, cloudArray) => [...new Set([...cloudArray, ...localArray])];
            const weeklyProgress = {};
            const weekIds = new Set([
                ...Object.keys(local.course.weeklyProgress),
                ...Object.keys(cloud.course.weeklyProgress)
            ]);
            weekIds.forEach((weekId) => {
                const localWeek = local.course.weeklyProgress[weekId] || {};
                const cloudWeek = cloud.course.weeklyProgress[weekId] || {};
                weeklyProgress[weekId] = {
                    quizAnswers: mergeMaps(localWeek.quizAnswers || {}, cloudWeek.quizAnswers || {}),
                    completedTasks: mergeArrays(localWeek.completedTasks || [], cloudWeek.completedTasks || [])
                };
            });

            const notesById = new Map(cloud.notes.notes.map((note) => [note.id, note]));
            local.notes.notes.forEach((note) => {
                const existing = notesById.get(note.id);
                if (!existing || note.updated >= existing.updated) notesById.set(note.id, note);
            });
            const deletedNotesById = new Map(cloud.notes.deleted.map((item) => [item.id, item.deletedAt]));
            local.notes.deleted.forEach((item) => {
                deletedNotesById.set(item.id, Math.max(deletedNotesById.get(item.id) || 0, item.deletedAt));
            });
            const deleted = [...deletedNotesById.entries()].map(([id, deletedAt]) => ({ id, deletedAt }));
            const notes = [...notesById.values()].filter((note) =>
                (deletedNotesById.get(note.id) || 0) < note.updated
            );
            const active = notes.some((note) => note.id === local.notes.active)
                ? local.notes.active
                : notes.some((note) => note.id === cloud.notes.active)
                    ? cloud.notes.active
                    : notes[0]?.id || null;
            const localResetAt = local.course.resetAt;
            const cloudResetAt = cloud.course.resetAt;
            const useLocalCourse = localResetAt > cloudResetAt;
            const useCloudCourse = cloudResetAt > localResetAt;
            const resetAt = Math.max(localResetAt, cloudResetAt);
            const selectedCourse = useLocalCourse ? local.course : cloud.course;
            const mergeChanges = (localChanges, cloudChanges) => {
                const result = { ...cloudChanges };
                Object.entries(localChanges).forEach(([id, change]) => {
                    if (!result[id] || change.updated >= result[id].updated) result[id] = change;
                });
                return result;
            };
            const itemChanges = {
                lessons: mergeChanges(local.course.itemChanges.lessons, cloud.course.itemChanges.lessons),
                favorites: mergeChanges(local.course.itemChanges.favorites, cloud.course.itemChanges.favorites)
            };
            const applyChanges = (items, changes, afterTime = 0) => {
                const result = new Set(items);
                Object.entries(changes).forEach(([id, change]) => {
                    if (change.updated <= afterTime) return;
                    if (change.value) result.add(id);
                    else result.delete(id);
                });
                return [...result];
            };
            const completedLessons = useLocalCourse || useCloudCourse
                ? selectedCourse.completedLessons
                : mergeArrays(local.course.completedLessons, cloud.course.completedLessons);
            const finalPrepAnswers = local.finalPrep.answersResetAt > cloud.finalPrep.answersResetAt
                ? local.finalPrep.answers
                : cloud.finalPrep.answersResetAt > local.finalPrep.answersResetAt
                    ? cloud.finalPrep.answers
                    : mergeMaps(local.finalPrep.answers, cloud.finalPrep.answers);

            return {
                course: {
                    completedLessons: applyChanges(completedLessons, itemChanges.lessons),
                    completedTasks: useLocalCourse || useCloudCourse
                        ? selectedCourse.completedTasks
                        : mergeArrays(local.course.completedTasks, cloud.course.completedTasks),
                    quizAnswers: useLocalCourse || useCloudCourse
                        ? selectedCourse.quizAnswers
                        : mergeMaps(local.course.quizAnswers, cloud.course.quizAnswers),
                    weeklyProgress: useLocalCourse
                        ? local.course.weeklyProgress
                        : useCloudCourse
                            ? cloud.course.weeklyProgress
                            : weeklyProgress,
                    favoriteLessons: applyChanges(
                        mergeArrays(local.course.favoriteLessons, cloud.course.favoriteLessons),
                        itemChanges.favorites,
                        0
                    ),
                    resetAt,
                    itemChanges
                },
                finalPrep: {
                    answers: finalPrepAnswers,
                    drafts: mergeMaps(local.finalPrep.drafts, cloud.finalPrep.drafts),
                    completed: mergeArrays(local.finalPrep.completed, cloud.finalPrep.completed),
                    answersResetAt: Math.max(local.finalPrep.answersResetAt, cloud.finalPrep.answersResetAt)
                },
                notes: { notes, active, deleted },
                study: {
                    cleared: mergeMaps(local.study.cleared, cloud.study.cleared),
                    bug: mergeMaps(local.study.bug, cloud.study.bug)
                }
            };
        }

        function stableProgressString(value) {
            const sortKeys = (item) => {
                if (Array.isArray(item)) return item.map(sortKeys);
                if (!progressIsRecord(item)) return item;
                return Object.keys(item).sort().reduce((sorted, key) => {
                    sorted[key] = sortKeys(item[key]);
                    return sorted;
                }, {});
            };
            return JSON.stringify(sortKeys(value));
        }

        function applyProgressSnapshot(value) {
            const progress = progressNormalize(value);
            const prepEditor = document.getElementById("prep-code-editor");
            const preservePrepEditor = prepEditor && document.activeElement === prepEditor;
            const prepDraft = preservePrepEditor ? prepEditor.value : "";
            const prepSelection = preservePrepEditor
                ? [prepEditor.selectionStart, prepEditor.selectionEnd]
                : null;
            state.completedLessons = progress.course.completedLessons;
            state.completedTasks = progress.course.completedTasks;
            state.quizAnswers = progress.course.quizAnswers;
            state.weeklyProgress = progress.course.weeklyProgress;
            state.favoriteLessons = progress.course.favoriteLessons;
            state.courseProgressResetAt = progress.course.resetAt;
            state.progressItemChanges = progress.course.itemChanges;
            finalPrepState = progress.finalPrep;

            try {
                localStorage.setItem(FINAL_PREP_STORAGE_KEY, JSON.stringify(finalPrepState));
                localStorage.setItem(STUDY_KEY, JSON.stringify(progress.study));
                localStorage.setItem(USER_NOTES_STORAGE_KEY, JSON.stringify(progress.notes));
            } catch (error) {
                console.warn("Birleşen ilerleme yerel depolamaya yazılamadı:", error);
            }
            saveState(true);
            window.dispatchEvent(new Event("ktu-user-progress-updated"));
            refreshAllViews();
            if (preservePrepEditor && prepEditor) {
                prepEditor.value = prepDraft;
                prepEditor.setSelectionRange(...prepSelection);
            }
            if (currentPageView === "study") renderStudy();
        }

        function showProgressSyncError(error) {
            console.error("Bulut ilerlemesi eşitlenemedi:", error);
            if (!progressSyncErrorNotified) {
                showToast("Bulut eşitlemesi şu anda yapılamadı; cihazındaki ilerleme korunuyor.", true);
                progressSyncErrorNotified = true;
            }
        }

        function setProgressItemChange(group, id, value) {
            if (!progressIsRecord(state.progressItemChanges)) state.progressItemChanges = { lessons: {}, favorites: {} };
            if (!progressIsRecord(state.progressItemChanges[group])) state.progressItemChanges[group] = {};
            state.progressItemChanges[group][id] = { value, updated: Date.now() };
        }

        function scheduleProgressRetry(uid) {
            clearTimeout(progressSyncRetryTimer);
            progressSyncRetryTimer = setTimeout(() => {
                progressSyncRetryTimer = null;
                if (progressSyncUid !== uid || licenseAuth?.currentUser?.uid !== uid ||
                    !state.authorized || !licenseVerified || !state.googleLinked || demoMode || state.demoMode) return;
                if (progressSyncReady) scheduleProgressSync();
                else void synchronizeGoogleProgress(licenseAuth.currentUser);
            }, 5000);
        }

        function scheduleProgressSync() {
            if (!progressSyncReady || !state.authorized || !licenseVerified || !state.googleLinked ||
                demoMode || state.demoMode || !licenseAuth?.currentUser ||
                licenseAuth.currentUser.uid !== progressSyncUid) return;
            const snapshot = readLocalProgressSnapshot();
            if (stableProgressString(snapshot) === progressSyncLastSynced) return;
            clearTimeout(progressSyncTimer);
            progressSyncTimer = setTimeout(async () => {
                progressSyncTimer = null;
                const user = licenseAuth && licenseAuth.currentUser;
                if (!progressSyncReady || !state.authorized || !licenseVerified || !state.googleLinked ||
                    demoMode || state.demoMode || !user ||
                    user.uid !== progressSyncUid) return;
                try {
                    const sentSnapshot = readLocalProgressSnapshot();
                    const result = await requestProgressApi("PUT", sentSnapshot, user);
                    if (licenseAuth?.currentUser?.uid !== user.uid || progressSyncUid !== user.uid) return;
                    progressSyncLastSynced = stableProgressString(progressNormalize(result.progress));
                    progressSyncErrorNotified = false;
                    const localSnapshot = readLocalProgressSnapshot();
                    const merged = mergeProgressSnapshots(localSnapshot, result.progress);
                    if (stableProgressString(merged) !== stableProgressString(localSnapshot)) {
                        applyProgressSnapshot(merged);
                    }
                    scheduleProgressSync();
                } catch (error) {
                    showProgressSyncError(error);
                    if (error.status === 403) stopGoogleProgressSync();
                    else scheduleProgressRetry(user.uid);
                }
            }, 1500);
        }

        async function synchronizeGoogleProgress(user) {
            if (!user || !state.authorized || !licenseVerified || !state.googleLinked || demoMode || state.demoMode) return false;
            const uid = user.uid;
            if (progressSyncReady && progressSyncUid === uid) return true;
            if (progressSyncPromise && progressSyncUid === uid) return progressSyncPromise;

            clearTimeout(progressSyncTimer);
            clearTimeout(progressSyncRetryTimer);
            progressSyncRetryTimer = null;
            progressSyncGeneration++;
            const generation = progressSyncGeneration;
            progressSyncUid = uid;
            progressSyncReady = false;

            const pending = (async () => {
                try {
                    const result = await requestProgressApi("GET", null, user);
                    if (generation !== progressSyncGeneration || licenseAuth?.currentUser?.uid !== uid ||
                        demoMode || state.demoMode) return false;
                    progressSyncLastSynced = stableProgressString(progressNormalize(result.progress));
                    applyProgressSnapshot(mergeProgressSnapshots(readLocalProgressSnapshot(), result.progress));
                    progressSyncReady = true;
                    progressSyncErrorNotified = false;
                    scheduleProgressSync();
                    return true;
                } catch (error) {
                    if (generation === progressSyncGeneration && licenseAuth?.currentUser?.uid === uid) {
                        showProgressSyncError(error);
                        if (error.status === 403) stopGoogleProgressSync();
                        else scheduleProgressRetry(uid);
                    }
                    return false;
                }
            })();
            progressSyncPromise = pending;
            try {
                return await pending;
            } finally {
                if (progressSyncPromise === pending) progressSyncPromise = null;
            }
        }

        function stopGoogleProgressSync() {
            progressSyncGeneration++;
            progressSyncUid = "";
            progressSyncReady = false;
            progressSyncLastSynced = "";
            progressSyncPromise = null;
            clearTimeout(progressSyncTimer);
            clearTimeout(progressSyncRetryTimer);
            progressSyncTimer = null;
            progressSyncRetryTimer = null;
        }

        function checkTempLicenseExpiry(notify = true) {
            if (!state.authorized || !state.isTempLicense) return false;
            const expiredByTime = state.tempExpiresAt && Date.now() >= Number(state.tempExpiresAt);

            if (expiredByTime) {
                if (state.tempKeyHash && !state.usedTempKeyHashes.includes(state.tempKeyHash)) {
                    state.usedTempKeyHashes.push(state.tempKeyHash);
                }
                storedLicenseVerificationId++;
                stopLicenseWatch();
                licenseVerified = false;
                demoMode = false;
                state.demoMode = false;
                state.authorized = false;
                state.isTempLicense = false;
                state.tempExpiresAt = 0;
                state.tempKeyHash = "";
                state.googleLinked = false;
                activeTempKeyLabel = "";
                state.guestMode = false;
                try { localStorage.removeItem(UNLOCK_STORAGE_KEY); localStorage.removeItem(KEYHASH_KEY); } catch (e) {}
                clearCourseContent();
                saveState();
                if (notify) {
                    refreshAllViews();
                    openLicenseModal(false);
                    document.body.classList.add("content-locked");
                    showToast("Geçici lisans süren doldu! Tek kullanımlık anahtar gir veya Misafir Girişi yap.", true);
                }
                return true;
            }
            return false;
        }

        // ---------------------------------------------------------------------
        // 3.5. YAYINLANAN HAFTALAR, BİLDİRİMLER VE SINAV TAKVİMİ YAPILANDIRMASI
        // ---------------------------------------------------------------------
        let PUBLISHED_WEEKS = [
            { id: "w1-2", label: "1. ve 2. Hafta" },
            { id: "w5", label: "5. Hafta" }
        ];

        const BUILTIN_NOTIFICATIONS = [];
        let SITE_NOTIFICATIONS = BUILTIN_NOTIFICATIONS;

        // KTÜ Trabzon MYO Bilgisayar Programcılığı 1. Sınıf — 2026-2027 Güz Sınav Takvimi
        

        const buildExamSchedule = (COURSES) => COURSES.flatMap((c, cIdx) =>
            c.exams.map((ex, eIdx) => ({
                id: `exam-${cIdx}-${eIdx}`,
                code: c.code,
                course: c.course,
                instructor: c.instructor,
                examType: ex.type,
                dateISO: ex.dateISO,
                room: ex.room,
                isPrimary: c.isPrimary,
                isStandard: ex.isStandard
            }))
        );
        let EXAM_SCHEDULE = buildExamSchedule(OFFICIAL_COURSE_EXAMS);

        // ---------------------------------------------------------------------
        // 4. FIRESTORE DERS NOTLARI
        // ---------------------------------------------------------------------
        function getAllLessons(userName) {
            const safeName = (userName || "Kerem").replace(/[<>"]/g, "");
            const personalize = (value) => {
                if (typeof value === "string") return value.replace(/Kerem/g, safeName);
                if (Array.isArray(value)) return value.map(personalize);
                if (value && typeof value === "object") {
                    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, personalize(item)]));
                }
                return value;
            };
            return COURSE_LESSONS.map(personalize);
        }

        const MASKED_CODE_PREVIEW = `// [LİSANS KORUMALI C# DERS NOTU]
const string durum = "Kilitli Önizleme";
int ornekA = 0, ornekB = 0;

Console.WriteLine("Bu içeriği görüntülemek için lisans gereklidir.");
// Tek kullanımlık lisans anahtarını aktifleştirerek tüm kodları açabilirsin.
if (durum == "Aktif")
{
    Console.WriteLine("Tüm ders notları ve açıklamalar açıldı.");
}`;

        // ---------------------------------------------------------------------
        // 5. FIRESTORE KOD PRATİĞİ GÖREVLERİ
        // ---------------------------------------------------------------------

        function getPracticeTasks(userName, weekId = getActiveWeekId()) {
            const name = (userName || "Kerem").replace(/[<>"]/g, "");
            return (PRACTICE_TASKS[weekId] || []).map((task) => {
                if (!hasPracticeValidator(task.validationId)) throw new Error("Practice task validator missing: " + task.validationId);
                const personalizedTask = Object.fromEntries(Object.entries(task).map(([key, value]) => [
                    key,
                    typeof value === "string" ? value.replace(/Kerem/g, name) : value
                ]));
                return {
                    ...personalizedTask,
                    validate: (code) => {
                        const result = validatePracticeCode(task.validationId, code);
                        return result.ok ? { ...result, simOut: personalizedTask.simOut } : result;
                    }
                };
            });
        }
        // ---------------------------------------------------------------------
        // 6. FIRESTORE TEST VE HAZIRLIK VERİLERİ
        // ---------------------------------------------------------------------
        

        // ---------------------------------------------------------------------
        // 6.5. FİNAL HAZIRLIK İÇERİĞİ
        // ---------------------------------------------------------------------
        

        

        // ---------------------------------------------------------------------
        // 7. C# SÖZDİZİMİ RENKLENDİRİCİ
        // ---------------------------------------------------------------------
        function escapeHtml(str) {
            return String(str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        }
        function escapeCode(str) {
            return String(str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
        }
         function personalizeText(text) {
            const name = (state.authorized && state.userName) ? state.userName.trim() : "Öğrenci";
            return String(text || "").replace(/\[(?:ogrenci|öğrenci|isim)\]|\{(?:ogrenci|öğrenci|isim)\}/gi, name);
        }


        function highlightCSharp(code) {
            const escaped = escapeCode(code);
            const tokenRegex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\$?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:const|if|else|switch|case|break|default|return|class|static|void|using|namespace|new|for|foreach|continue|while|do|in)\b|\b(?:int|double|string|char|bool|sbyte|byte|short|ushort|uint|long|ulong|Console|Convert)\b|\b(?:WriteLine|Write|ReadLine|ReadKey|ToInt16|ToInt32)\b|\b\d+(?:\.\d+)?\b)/g;

            return escaped.replace(tokenRegex, (match) => {
                if (match.startsWith("//") || match.startsWith("/*")) return `<span class="tok-com">${match}</span>`;
                if (match.startsWith('"') || match.startsWith('$"') || match.startsWith("'")) return `<span class="tok-str">${match}</span>`;
                if (/^(const|if|else|switch|case|break|default|return|class|static|void|using|namespace|new|for|foreach|continue|while|do|in)$/.test(match)) return `<span class="tok-kw">${match}</span>`;
                if (/^(int|double|string|char|bool|sbyte|byte|short|ushort|uint|long|ulong|Console|Convert)$/.test(match)) return `<span class="tok-type">${match}</span>`;
                if (/^(WriteLine|Write|ReadLine|ReadKey|ToInt16|ToInt32)$/.test(match)) return `<span class="tok-fn">${match}</span>`;
                if (/^\d/.test(match)) return `<span class="tok-num">${match}</span>`;
                return match;
            });
        }

        // ---------------------------------------------------------------------
        // 8. YARDIMCI BİLDİRİM & KOPYALAMA
        // ---------------------------------------------------------------------
        let toastTimer = null;
        let uiAudioContext = null;
        function playInterfaceSound(kind = "tap") {
            const enabled = kind === "complete" ? state.completionSounds : state.uiSounds;
            if (!enabled) return;
            try {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) return;
                if (!uiAudioContext) uiAudioContext = new AudioContextClass();
                if (uiAudioContext.state === "suspended") uiAudioContext.resume();
                const now = uiAudioContext.currentTime;
                const notes = kind === "complete" ? [{ f: 660, d: 0.14, t: 0 }, { f: 880, d: 0.18, t: 0.075 }] : kind === "notification" ? [{ f: 740, d: 0.11, t: 0 }] : [{ f: 520, d: 0.035, t: 0 }];
                notes.forEach(note => {
                    const oscillator = uiAudioContext.createOscillator();
                    const gain = uiAudioContext.createGain();
                    oscillator.type = "sine";
                    oscillator.frequency.setValueAtTime(note.f, now + note.t);
                    gain.gain.setValueAtTime(0.0001, now + note.t);
                    gain.gain.exponentialRampToValueAtTime(kind === "tap" ? 0.012 : 0.022, now + note.t + 0.012);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.t + note.d);
                    oscillator.connect(gain);
                    gain.connect(uiAudioContext.destination);
                    oscillator.start(now + note.t);
                    oscillator.stop(now + note.t + note.d + 0.01);
                });
            } catch (err) { /* Ses desteği yoksa sessizce devam et. */ }
        }
        // isSystem: sistem mesajları, pop-up bildirimleri kapalı olsa da gösterilir
        function showToast(msg, isSystem = false, duration = 2600) {
            if (!isSystem && !state.popupsEnabled) return;
            const box = document.getElementById("toast-box");
            const txt = document.getElementById("toast-text");
            if (!box || !txt) return;
            txt.textContent = msg;
            box.classList.remove("opacity-0", "translate-y-4");
            box.classList.add("opacity-100", "translate-y-0");
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                box.classList.add("opacity-0", "translate-y-4");
                box.classList.remove("opacity-100", "translate-y-0");
            }, duration);
        }

        function copyTextSafe(text) {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.left = "-9999px";
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand("copy");
                showToast("Kod panoya kopyalandı!");
            } catch (e) {
                showToast("Kopyalama başarısız oldu.", true);
            }
            document.body.removeChild(ta);
        }

        // ---------------------------------------------------------------------
        // 8.5. KOD İNDİRME (Visual Studio / VS Code uyumlu dosyalar)
        // ---------------------------------------------------------------------
        function detectCodeExtension(code) {
            const t = code.trim();
            if (/^<(!doctype|html|head|body|div|section|main|p|h[1-6])\b/i.test(t)) return "html";
            if (/\bConsole\.\w+|\busing\s+System\b|\bnamespace\s+\w+|\b(int|string|double|bool|char|sbyte|byte|short|ushort)\??\s+\w+\s*[=;,]/.test(t)) return "cs";
            if (/^\s*(def\s+\w+\s*\(.*\)\s*:|from\s+[\w.]+\s+import\s|import\s+\w+\s*$|print\s*\(.*\)\s*$)/m.test(t)) return "py";
            if (/\bconsole\.log\b|\bfunction\b|\b(let|var|const)\s+\w+\s*=|=>/.test(t)) return "js";
            if (/^[.#@:]?[\w-]+[^{;]*\{[^}]*:[^}]*\}/.test(t)) return "css";
            if (/^(select|insert|create|update|delete)\s/i.test(t)) return "sql";
            return "cs"; // Ders dili C#
        }

        function downloadCode(code, baseName, lang) {
            if (!code || !code.trim()) {
                showToast("İndirilecek kod yok.", true);
                return;
            }
            const ext = lang || detectCodeExtension(code);
            const body = code.replace(/\r?\n/g, "\r\n") + "\r\n";
            // BOM: Visual Studio'nun Türkçe karakterleri doğru okuması için
            const bom = (ext === "cs" || ext === "html") ? "\uFEFF" : "";
            try {
                const url = URL.createObjectURL(new Blob([bom + body], { type: "application/octet-stream" }));
                const link = document.createElement("a");
                link.href = url;
                link.download = `${baseName}.${ext}`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                showToast(`${baseName}.${ext} indiriliyor.`);
            } catch (e) {
                showToast("İndirme başarısız oldu.", true);
            }
        }

        // ---------------------------------------------------------------------
        // 9. LİSANS MODALI & ÜST KÖŞE ROZETİ YÖNETİMİ
        // ---------------------------------------------------------------------
        function openLicenseModal(fromGuest = false) {
            const keyModal = document.getElementById("key-modal");
            const keyErrorBox = document.getElementById("key-error-box");
            const closeBtn = document.getElementById("close-key-modal-btn");
            const guestBtnLabel = document.getElementById("guest-btn-label");

            keyErrorBox.classList.add("hidden");
            keyModal.classList.remove("hidden");
            keyModal.classList.add("flex");

            if (fromGuest || state.guestMode) {
                closeBtn.classList.remove("hidden");
                guestBtnLabel.textContent = "Misafir Önizlemesine Dön";
            } else {
                closeBtn.classList.add("hidden");
                guestBtnLabel.textContent = "Misafir Girişi";
            }

            setTimeout(() => document.getElementById("access-key-input").focus(), 100);
        }

        function closeLicenseModalToGuest() {
            const keyModal = document.getElementById("key-modal");
            if (state.authorized && demoMode) {
                storedLicenseVerificationId++;
                stopLicenseWatch();
                licenseVerified = false;
                state.authorized = false;
                state.isTempLicense = false;
                state.tempExpiresAt = 0;
                state.tempKeyHash = "";
                activeTempKeyLabel = "";
                clearCourseContent();
                try {
                    localStorage.removeItem(UNLOCK_STORAGE_KEY);
                    localStorage.removeItem(KEYHASH_KEY);
                } catch (error) {
                    console.warn("Lisans önbelleği temizlenemedi:", error);
                }
            }
            demoMode = false;
            state.demoMode = false;
            state.guestMode = true;
            syncPublishedWeeks();
            saveState();
            document.body.classList.remove("content-locked");
            keyModal.classList.add("hidden");
            keyModal.classList.remove("flex");
            refreshAllViews();
            if (!examSession) showToast("Misafir önizleme moduna geçildi.", true);
        }

        function updateLicenseUI() {
            const badge = document.getElementById("nav-license-badge");
            const dot = document.getElementById("nav-license-dot");
            const text = document.getElementById("nav-license-text");
            const guestBanner = document.getElementById("guest-banner");
            const guestBannerCard = guestBanner.firstElementChild;
            const guestBannerTitle = document.getElementById("guest-banner-title");
            const guestBannerDescription = document.getElementById("guest-banner-description");
            const guestBannerText = document.getElementById("guest-banner-text");
            const guestBannerIcon = guestBanner.querySelector("svg");
            const bannerActivateButton = document.getElementById("banner-activate-btn");

            const drawerPill = document.getElementById("drawer-license-pill");
            const drawerDesc = document.getElementById("drawer-license-desc");
            const drawerBtn = document.getElementById("drawer-activate-btn");
            const googleLinkBtn = document.getElementById("link-license-google-btn");
            const nameBlock = document.getElementById("settings-name-block");
            const resetBlock = document.getElementById("settings-reset-block");

            if (state.authorized && demoMode) {
                badge.className = "px-3 sm:px-3.5 py-2 rounded-xl text-[11px] font-mono font-semibold flex items-center gap-1.5 sm:gap-2 border transition cursor-default bg-sky-500/12 border-sky-400/35 text-sky-300";
                dot.className = "w-2 h-2 rounded-full shrink-0 bg-sky-400";
                text.textContent = "Deneme Modu";
                badge.title = "Deneme erişimi: yalnızca ilk ders, kod görevleri ve testler açık.";
                guestBannerTitle.textContent = "Deneme Modundasın:";
                guestBannerDescription.textContent = "Yalnızca 1. haftanın 1. dersi, kod görevleri ve testleri açık.";
                guestBanner.classList.remove("hidden");
                guestBannerCard.classList.replace("bg-amber-500/12", "bg-sky-500/12");
                guestBannerCard.classList.replace("border-amber-400/30", "border-sky-400/30");
                guestBannerText.classList.replace("text-amber-200", "text-sky-200");
                guestBannerIcon.classList.replace("text-amber-400", "text-sky-400");
                bannerActivateButton.classList.replace("bg-amber-400", "bg-sky-400");
                document.getElementById("banner-activate-label").textContent = "Tam Lisans Al";

                drawerPill.className = "text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-300";
                drawerPill.textContent = "Deneme Modu";
                drawerDesc.textContent = "Deneme erişiminde yalnızca 1. haftanın 1. dersi, kod görevleri ve testleri açıktır.";
                drawerBtn.classList.remove("hidden");
                document.getElementById("drawer-activate-label").textContent = "Tam Lisans Al";
                googleLinkBtn.classList.add("hidden");
                nameBlock.classList.add("hidden");
                resetBlock.classList.add("hidden");
            } else if (state.authorized && state.isTempLicense) {
                const remMs = Math.max(0, Number(state.tempExpiresAt || 0) - Date.now());
                const remH = Math.floor(remMs / 3600000);
                const remM = Math.floor((remMs % 3600000) / 60000);
                const remText = remH > 0 ? `${remH}s ${remM}dk` : `${remM}dk`;

                badge.className = "px-3 sm:px-3.5 py-2 rounded-xl text-[11px] font-mono font-semibold flex items-center gap-1.5 sm:gap-2 border transition cursor-pointer temp-license-badge";
                dot.className = "w-2 h-2 rounded-full shrink-0 bg-purple-400 animate-pulse";
                text.textContent = `Geçici Lisans (${remText})`;
                badge.title = "Geçici sınıf lisansı aktif. Süre bitince tekrar anahtar gerekir.";
                guestBanner.classList.add("hidden");

                drawerPill.className = "text-[11px] font-mono px-2.5 py-0.5 rounded-full temp-license-badge";
                drawerPill.textContent = `Geçici Lisans • ${remText}`;
                drawerDesc.textContent = `Sınıf geçici lisansıyla giriş yaptın. Kalan erişim süren: ${remH} saat ${remM} dakika. Süre dolduğunda anahtar devre dışı kalır.`;
                drawerBtn.classList.remove("hidden");
                document.getElementById("drawer-activate-label").textContent = "Kalıcı Anahtar Gir";
                googleLinkBtn.classList.add("hidden");
                nameBlock.classList.remove("hidden");
                resetBlock.classList.remove("hidden");
            } else if (state.authorized) {
                badge.className = "px-3 sm:px-3.5 py-2 rounded-xl text-[11px] font-mono font-semibold flex items-center gap-1.5 sm:gap-2 border transition cursor-default bg-emerald-500/12 border-emerald-400/35 text-emerald-400";
                dot.className = "w-2 h-2 rounded-full shrink-0 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]";
                text.textContent = "Lisans Aktif";
                badge.title = "Tam erişim lisansın bu cihazda aktif";
                guestBanner.classList.add("hidden");

                drawerPill.className = "text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-400";
                drawerPill.textContent = "Lisans Aktif";
                drawerDesc.textContent = state.googleLinked
                    ? "Lisansın doğrulandı ve Google hesabına bağlandı. Tüm ders notları, simülatörler ve testler sınırsız açık."
                    : "Tek kullanımlık lisansın doğrulandı. Tüm ders notları, simülatörler ve testler sınırsız açık.";
                drawerBtn.classList.add("hidden");
                googleLinkBtn.classList.toggle("hidden", state.googleLinked);
                nameBlock.classList.remove("hidden");
                resetBlock.classList.remove("hidden");
            } else {
                badge.className = "px-3 sm:px-3.5 py-2 rounded-xl text-[11px] font-mono font-semibold flex items-center gap-1.5 sm:gap-2 border transition cursor-pointer bg-amber-500/12 border-amber-400/35 text-amber-300 hover:bg-amber-500/20";
                dot.className = "w-2 h-2 rounded-full shrink-0 bg-amber-400 animate-pulse";
                text.textContent = "Misafir Girişi";
                badge.title = "Lisans anahtarı girerek tüm notları açmak için tıkla";
                guestBannerTitle.textContent = "Misafir Önizleme Modundasın:";
                guestBannerDescription.textContent = "Site arayüzünü inceleyebilirsin ancak ders notları ve sorular kilitlidir.";
                guestBannerCard.classList.replace("bg-sky-500/12", "bg-amber-500/12");
                guestBannerCard.classList.replace("border-sky-400/30", "border-amber-400/30");
                guestBannerText.classList.replace("text-sky-200", "text-amber-200");
                guestBannerIcon.classList.replace("text-sky-400", "text-amber-400");
                bannerActivateButton.classList.replace("bg-sky-400", "bg-amber-400");
                document.getElementById("banner-activate-label").textContent = "Lisans Anahtarını Aktifleştir";
                guestBanner.classList.remove("hidden");

                drawerPill.className = "text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300";
                drawerPill.textContent = "Misafir Modu";
                drawerDesc.textContent = "Şu an önizleme modundasın. Ders notlarını, kod pratiğini ve test sorularını açmak için lisans anahtarını gir.";
                drawerBtn.classList.remove("hidden");
                document.getElementById("drawer-activate-label").textContent = "Lisans Anahtarını Aktifleştir";
                googleLinkBtn.classList.add("hidden");
                nameBlock.classList.add("hidden");
                resetBlock.classList.add("hidden");
            }
            inviteBanner();
        }

        // ---------------------------------------------------------------------
        // 10. ARAYÜZ AYARLARINI UYGULAMA
        // ---------------------------------------------------------------------
        const THEME_ICONS = {
            dark:  '<path d="M12 3a6 6 0 009 9 9 9 0 11-9-9z" /><path d="M19 3v4M21 5h-4" />',
            light: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />'
        };

        function fxActive() {
            return state.fxEnabled && !state.simpleMode && !state.mobileUiMode && isClassicPack(state.pack);
        }

        function scrollMode() {
            return (state.simpleMode || state.mobileUiMode) ? "auto" : "smooth";
        }

        const liquidRangeControls = Object.create(null);
        const liquidSwitchControls = Object.create(null);

        function liquidControlColor() {
            return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#3291FF";
        }

        // Live updates are local UI preferences, not course progress.
        function syncLiquidAppearance() {
            const html = document.documentElement;
            const blur = state.liquidBlurLevel = normalizeLiquidBlur(state.liquidBlurLevel);
            const transparency = state.liquidTransparency = normalizeLiquidTransparency(state.liquidTransparency);
            const active = state.pack === "liquid" && !state.simpleMode;
            const mobile = !!state.mobileUiMode;
            html.style.setProperty("--lg-appearance-blur", String(blur));
            html.style.setProperty("--lg-appearance-transparency", String(transparency));
            html.style.setProperty("--lg-appearance-fallback-blur", liquidBlur(10, blur, mobile) + "px");
            html.style.setProperty("--lg-appearance-header-blur", liquidBlur(24, blur, mobile) + "px");
            html.style.setProperty("--lg-appearance-mobile-header-blur", liquidBlur(20, blur, mobile) + "px");
            html.style.setProperty("--lg-appearance-preview-blur", liquidBlur(2, blur, mobile) + "px");
            const cover = (name, base, min) => html.style.setProperty("--lg-appearance-" + name, (liquidTint(base, transparency, min) * 100).toFixed(2) + "%");
            cover("header-cover", .80, .55);
            cover("nav-cover", .70, .30);
            cover("mobile-header-cover", html.classList.contains("light") ? .78 : .74, .55);
            cover("preview-cover", .50, .12);
            cover("clear-cover", .45, html.classList.contains("light") ? .30 : .12);
            cover("selected-cover", .65, .30);
            cover("strong-cover", .92, .80);
            cover("github-cover", .78, .62);
            cover("news-cover", .82, .62);
            html.toggleAttribute("data-lg-custom-transparency", transparency !== DEFAULT_LIQUID_TRANSPARENCY);

            const color = liquidControlColor();
            for (const [id, value] of [["liquid-blur-slider", blur], ["liquid-transparency-slider", transparency]]) {
                const host = document.getElementById(id);
                host.inert = !active;
                host.setAttribute("aria-disabled", String(!active));
                liquidRangeControls[id]?.update({ value, color });
            }
            document.getElementById("liquid-blur-value").textContent = blur + " px";
            document.getElementById("liquid-transparency-value").textContent = "%" + transparency;
            document.getElementById("liquid-appearance-reset").disabled = !active;
            document.getElementById("liquid-appearance-hint").textContent = state.simpleMode
                ? "Sade Mod açık. Cam efektleri kapalı; tercihlerin korunur."
                : state.pack !== "liquid" ? "Bu ayarlar yalnızca LiquidGlass temasında uygulanır."
                : mobile ? "Cam yüzeyleri ayarla. Akıcılık için mobilde bulanıklık sınırlandırılır."
                : "Cam yüzeylerin görünümünü ayarla. Yazılar ve simgeler etkilenmez.";
        }

        function syncLiquidControls(isMobileDev) {
            const color = liquidControlColor();
            const setRange = (id, value) => liquidRangeControls[id]?.update({ value, color });
            const setSwitch = (id, props) => liquidSwitchControls[id]?.update({ color, ...props });

            setRange("blur-slider", state.blur);
            setRange("glass-opacity-slider", state.glassOpacity);
            setRange("font-slider", state.fontScale);

            setSwitch("toggle-fx-btn", { checked: fxActive() });
            setSwitch("toggle-ui-sounds-btn", { checked: !!state.uiSounds });
            setSwitch("toggle-completion-sounds-btn", { checked: !!state.completionSounds });
            setSwitch("pref-mobile-ui-btn", {
                checked: !!state.mobileUiMode,
                disabled: !isMobileDev,
                description: isMobileDev
                    ? "Telefonlar için sade, hızlı ve tek el odaklı düzen"
                    : "Masaüstünde kullanılamıyor",
            });
            setSwitch("pref-countdown-btn", { checked: !!state.showExamCountdown });
            setSwitch("pref-popups-btn", { checked: !!state.popupsEnabled });
            setSwitch("pref-simple-btn", { checked: !!state.simpleMode });
            setSwitch("pref-wide-btn", {
                checked: false,
                disabled: true,
                description: "Kutuları ve sayfayı sağa sola genişletir. Şu anda kullanılamıyor.",
            });
            setSwitch("pref-timer-btn", { checked: !!state.studyTimerEnabled });
        }

        // Açık/koyu görünüm geçişini mevcut tema durumundan ayır; animasyon
        // yoksa (Sade Mod, azaltılmış hareket, WebGL yok) ayarı anında uygula.
        function turnTheme(from, change, animate = true) {
            const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
            if (!animate || state.simpleMode || state.mobileUiMode ||
                !window.ktuThemeSweep?.(from, normalizeLiquidAccent(accent), change)) change();
        }

        function setThemeMode(mode, from = null, announce = false) {
            const samePack = isClassicPack(state.pack);
            if (samePack && state.theme === mode) return;
            const change = () => {
                if (!isClassicPack(state.pack)) state.pack = "classic";
                state.theme = mode;
                saveState();
                applySettings();
                if (announce) showToast(mode === "dark" ? "Loş Koyu tema aktif." : "Aydınlık tema aktif.");
            };
            turnTheme(from, change, samePack);
        }

        let currentQuickDockTab = "lessons";
        const iosGlassUi = {
            mounted: false,
            unmountSlide: null,
            heroModeTabs: null,
            dockTabs: null,
            clockInterval: null
        };

        function syncDockActiveTab(tab) {
            currentQuickDockTab = tab;
            document.querySelectorAll("#mobile-ui-dock [data-mdock]").forEach((btn) => {
                btn.classList.toggle("is-active", btn.dataset.mdock === tab);
            });
            if (iosGlassUi.dockTabs && typeof iosGlassUi.dockTabs.setValue === "function") {
                try { iosGlassUi.dockTabs.setValue(tab); } catch (e) {}
            }
        }

        function navigateQuickTab(tab) {
            syncDockActiveTab(tab);
            if (tab === "lessons") switchPageView("home", "lessons-section");
            else if (tab === "practice") switchPageView("home", "practice-section");
            else if (tab === "study") openStudy();
            else if (tab === "prep") switchPageView("prep");
            else if (tab === "exams") switchPageView("exams");
        }

        function setIosMode(mode, fromEl = null) {
            const nextMode = mode === "light" ? "light" : "dark";
            const samePack = state.pack === "ios";
            if (samePack && state.iosMode === nextMode) return;
            const change = () => {
                state.pack = "ios";
                state.iosMode = nextMode;
                saveState();
                applySettings();
            };
            turnTheme(fromEl, change, samePack);
        }

        function updateIosStatusAndIsland() {
            if (state.pack !== "ios" || state.mobileUiMode) return;
            const clockEl = document.getElementById("ios-live-clock");
            if (clockEl) {
                const now = new Date();
                clockEl.textContent = now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
            }
            const labelEl = document.getElementById("ios-di-label");
            const metaEl = document.getElementById("ios-di-meta");
            if (!labelEl || !metaEl) return;
            const timerText = document.getElementById("timer-mini-time")?.textContent?.trim() || "25:00";
            if (typeof timerState !== "undefined" && timerState && timerState.running) {
                labelEl.textContent = timerState.mode === "pomodoro" ? "Odak Sayacı Aktif" : "Mola Sayacı";
                metaEl.textContent = timerText;
                return;
            }
            if (state.authorized) {
                const all = getLessons(state.userName).filter((l) => !l.extra);
                const done = all.filter((l) => state.completedLessons.includes(l.id)).length;
                labelEl.textContent = `${state.userName || "Öğrenci"} · C# İlerleme`;
                metaEl.textContent = `${done}/${all.length}`;
            } else {
                labelEl.textContent = "KTÜ C# · Önizleme";
                metaEl.textContent = "Misafir";
            }
        }

        function unmountIosGlassWidgets() {
            if (!iosGlassUi.mounted) return;
            iosGlassUi.mounted = false;
            if (iosGlassUi.unmountSlide) { try { iosGlassUi.unmountSlide(); } catch (e) {} iosGlassUi.unmountSlide = null; }
            if (iosGlassUi.heroModeTabs) { try { iosGlassUi.heroModeTabs.unmount(); } catch (e) {} iosGlassUi.heroModeTabs = null; }
            if (iosGlassUi.dockTabs) { try { iosGlassUi.dockTabs.unmount(); } catch (e) {} iosGlassUi.dockTabs = null; }
            if (iosGlassUi.clockInterval) { clearInterval(iosGlassUi.clockInterval); iosGlassUi.clockInterval = null; }
            ["ios-hero-slide", "ios-hero-mode", "ios-dock-tabs"].forEach((id) => {
                const el = document.getElementById(id);
                if (el) el.innerHTML = "";
            });
        }

        function syncIosGlassWidgets(activePack) {
            const shouldMount = activePack === "ios" && !state.mobileUiMode && !!window.__lg;
            if (!shouldMount) {
                unmountIosGlassWidgets();
                return;
            }
            updateIosStatusAndIsland();
            if (!iosGlassUi.clockInterval) {
                iosGlassUi.clockInterval = setInterval(updateIosStatusAndIsland, 15000);
            }
            if (iosGlassUi.mounted) {
                if (iosGlassUi.heroModeTabs && typeof iosGlassUi.heroModeTabs.setValue === "function") {
                    try { iosGlassUi.heroModeTabs.setValue(state.iosMode); } catch (e) {}
                }
                if (iosGlassUi.dockTabs && typeof iosGlassUi.dockTabs.setValue === "function") {
                    try { iosGlassUi.dockTabs.setValue(currentQuickDockTab); } catch (e) {}
                }
                return;
            }
            const slideEl = document.getElementById("ios-hero-slide");
            const modeEl = document.getElementById("ios-hero-mode");
            const dockEl = document.getElementById("ios-dock-tabs");
            try {
                iosGlassUi.mounted = true;
                if (slideEl && window.__lg.mountSlide) {
                    iosGlassUi.unmountSlide = window.__lg.mountSlide(slideEl, {
                        label: "Kaydır, derslere başla",
                        pending: "Açılıyor…",
                        apply: () => switchPageView("home", "lessons-section")
                    });
                }
                if (modeEl && window.__lg.mountTabs) {
                    iosGlassUi.heroModeTabs = window.__lg.mountTabs(modeEl, {
                        label: "iOS Görünüm",
                        initial: state.iosMode,
                        options: [
                            { value: "dark", label: "Koyu" },
                            { value: "light", label: "Açık" }
                        ],
                        onSelect: (m) => {
                            if (m !== state.iosMode) setIosMode(m, modeEl);
                        }
                    });
                }
                if (dockEl && window.__lg.mountTabs) {
                    iosGlassUi.dockTabs = window.__lg.mountTabs(dockEl, {
                        label: "iOS Hızlı Gezinme",
                        initial: currentQuickDockTab,
                        options: [
                            { value: "lessons", label: "Dersler" },
                            { value: "practice", label: "Pratik" },
                            { value: "study", label: "Çalışma" },
                            { value: "prep", label: "Final 53" },
                            { value: "exams", label: "Takvim" }
                        ],
                        onSelect: (tab) => navigateQuickTab(tab)
                    });
                }
            } catch (e) {
                console.warn("iOS Liquid Glass bileşeni başlatılamadı:", e);
            }
        }

        function applySettings() {
            const html = document.documentElement;
            const isMobileDev = detectMobileDevice();
            if (state.wideMode) {
                state.wideMode = false;
                saveState();
            }
            const liquidAccent = normalizeLiquidAccent(state.liquidAccent);
            const liquidRgb = hexToRgbString(liquidAccent);
            html.style.setProperty("--lg18-brand", liquidAccent);
            html.style.setProperty("--lg18-brand-rgb", liquidRgb);
            html.style.setProperty("--lg18-brand-soft", mixHex(liquidAccent, "#ffffff", 0.42));
            PACKS.liquid.accent = {
                main: liquidAccent,
                rgb: liquidRgb,
                sec: mixHex(liquidAccent, "#ffffff", 0.42)
            };
            if (!isMobileDev && state.mobileUiMode) {
                state.mobileUiMode = false;
            }
            if (state.mobileUiMode && state.wideMode) {
                state.wideMode = false;
            }

            if (PACKS.classic) {
                PACKS.classic.light = state.theme === "light";
                PACKS.classic.accent = ACCENT_THEMES[state.accent] || ACCENT_THEMES.sky;
            }
            if (PACKS.ios) {
                PACKS.ios.light = state.iosMode === "light";
                PACKS.ios.accent = state.iosMode === "light"
                    ? { main: "#007aff", rgb: "0, 122, 255", sec: "#34c759" }
                    : { main: "#0a84ff", rgb: "10, 132, 255", sec: "#5ac8fa" };
            }

            const cTheme = !state.mobileUiMode ? (previewCustom || (state.pack === "custom" ? getCustomTheme() : null)) : null;
            const normalizedStatePack = state.pack === "" ? "classic" : state.pack;
            const pack = cTheme ? "custom" : (normalizedStatePack !== "custom" && PACKS[normalizedStatePack] ? normalizedStatePack : "liquid");
            if (cTheme) { PACKS.custom.light = !!cTheme.light; PACKS.custom.accent = ctAccent(cTheme); }
            const isLight = pack === "jellykit"
                ? state.jellykitMode === "light"
                : pack === "liquid"
                    ? state.liquidMode === "light"
                    : pack === "ios"
                        ? state.iosMode === "light"
                        : pack === "classic"
                            ? state.theme === "light"
                            : !!PACKS[pack]?.light;

            if (pack) html.dataset.pack = pack; else delete html.dataset.pack;
            html.classList.toggle("mobile-ui-mode", !!state.mobileUiMode);
            renderPackBg(pack);
            paintCustomBg(cTheme);
            markActiveCustom();
            html.classList.toggle("light", isLight);
            html.classList.toggle("dark", !isLight);
            html.classList.toggle("simple-mode", state.simpleMode);
            if (state.simpleMode || matchMedia("(prefers-reduced-motion: reduce)").matches) cancelWeekTransitions();
            html.classList.toggle("wide-mode", !state.mobileUiMode && state.wideMode);
            const island = document.getElementById("study-timer-island");
            if (island) {
                island.classList.toggle("timer-enabled", !!state.studyTimerEnabled && !state.mobileUiMode);
                if (!state.studyTimerEnabled || state.mobileUiMode) {
                    const pop = document.getElementById("timer-expanded-popover");
                    if (pop) pop.classList.add("hidden");
                }
            }

            document.getElementById("quick-theme-icon").innerHTML =
                THEME_ICONS[isLight ? "light" : "dark"];

            document.getElementById("home-exam-countdown-card").classList.toggle("hidden", !state.showExamCountdown);
            const accentObj = PACKS[pack]?.accent || (ACCENT_THEMES[state.accent] || ACCENT_THEMES.sky);
            html.style.setProperty("--accent", accentObj.main);
            html.style.setProperty("--accent-rgb", accentObj.rgb);
            html.style.setProperty("--accent-2", accentObj.sec);
            recolorKtuLogoElements(accentObj.main);
            if (pack === "liquid") {
                html.style.setProperty("--lg-brand", liquidAccent, "important");
                html.style.setProperty("--lg-ring", liquidAccent, "important");
                html.style.setProperty("--lg-brand-rgb", liquidRgb, "important");
                html.style.setProperty("--accent", liquidAccent, "important");
                html.style.setProperty("--accent-rgb", liquidRgb, "important");
                html.style.setProperty("--accent-2", PACKS.liquid.accent.sec, "important");
                html.style.setProperty("--c-brand", liquidAccent);
                html.style.setProperty("--c-brand-rgb", liquidRgb);
            }
            html.style.setProperty("--glass-blur", `${state.blur}px`);
            state.glassOpacity = Math.max(0, Math.min(35, Number(state.glassOpacity ?? 3)));
            html.style.setProperty("--glass-opacity", `${state.glassOpacity / 100}`);
            html.style.setProperty("--glass-opacity-percent", `${state.glassOpacity}%`);
            syncLiquidAppearance();
            html.style.setProperty("--font-scale", `${state.fontScale / 100}`);

            const allowedCursorStyles = ["halo", "focus", "spotlight", "trail", "dot", "orbit", "crosshair", "diamond", "pulse"];
            if (!allowedCursorStyles.includes(state.cursorStyle)) state.cursorStyle = "halo";
            document.body.dataset.cursorStyle = state.cursorStyle;
            document.querySelectorAll("#cursor-style-grid [data-cursor-style]").forEach((btn) => {
                const active = btn.dataset.cursorStyle === state.cursorStyle;
                btn.classList.toggle("cursor-style-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });
            document.body.classList.toggle("fx-disabled", !fxActive());
            if (!fxActive()) {
                document.querySelectorAll(".spotlight-card, .magnetic-btn").forEach(el => { el.style.transform = ""; });
            }

            // Klasik Neon Stüdyo durumu ve Fare İmleci kilidi (yalnızca klasik temalarda ve masaüstünde açık)
            const inClassic = isClassicPack(pack);
            const cursorUnlocked = inClassic && !state.mobileUiMode;
            const classicPill = document.getElementById("classic-active-pill");
            if (classicPill) classicPill.classList.toggle("hidden", !inClassic);
            const cursorGuardBox = document.getElementById("cursor-classic-guard-box");
            if (cursorGuardBox) cursorGuardBox.classList.toggle("is-locked", !cursorUnlocked);
            const cursorLockBadge = document.getElementById("cursor-lock-badge");
            if (cursorLockBadge) {
                cursorLockBadge.textContent = state.mobileUiMode
                    ? "Mobilde Kısıtlı"
                    : (cursorUnlocked ? "Klasik · Aktif" : "Sadece Klasik Temada");
            }
            const cursorLockHint = document.getElementById("cursor-lock-hint");
            if (cursorLockHint) {
                cursorLockHint.textContent = state.mobileUiMode
                    ? "Dokunmatik Mobil Arayüz modunda fare imleci ve 3D kart eğimi devre dışıdır."
                    : (cursorUnlocked
                        ? "Klasik Neon Stüdyo aktif: dilediğin imleç efektini seçebilirsin."
                        : "İmleç özelleştirme yalnızca Klasik Neon Stüdyo temalarından biri seçiliyken açılır.");
            }

            // Mobil Arayüz düğmeleri, etiketleri ve mobil öneri bandı senkronu
            const mobInfoBtn = document.getElementById("pref-mobile-info-btn");
            if (mobInfoBtn) mobInfoBtn.classList.toggle("hidden", !state.mobileUiMode && !isMobileDev);
            const mobBanner = document.getElementById("mobile-recommend-banner");
            if (mobBanner) {
                mobBanner.classList.toggle("is-visible", isMobileDev && !state.mobileUiMode && !state.mobileRecommendDismissed);
            }

            const displayName = state.authorized ? (state.userName || "Öğrenci") : "Misafir";
            document.getElementById("hero-user-name").textContent = displayName;
            document.getElementById("settings-name-input").value = state.userName || "";

            document.getElementById("blur-value-label").textContent = `${state.blur}px`;
            document.getElementById("glass-opacity-value").textContent = `${state.glassOpacity}%`;
            document.getElementById("font-value-label").textContent = `${state.fontScale}%`;

            const darkBtn = document.getElementById("theme-dark-btn");
            const lightBtn = document.getElementById("theme-light-btn");
            darkBtn.classList.toggle("accent-soft", inClassic && !isLight);
            lightBtn.classList.toggle("accent-soft", inClassic && isLight);
            document.querySelectorAll(".jellykit-mini-preview").forEach((el) => { el.dataset.mode = state.jellykitMode; });
            document.querySelectorAll(".lg-mini").forEach((el) => { el.dataset.mode = state.liquidMode; });
            const liquidAccentInput = document.getElementById("liquid-accent-input");
            if (liquidAccentInput) { liquidAccentInput.value = normalizeLiquidAccent(state.liquidAccent); syncLiquidColorPicker(liquidAccentInput); }
            document.querySelectorAll("[data-liquid-accent]").forEach((btn) => {
                btn.classList.toggle("is-active", normalizeLiquidAccent(btn.dataset.liquidAccent) === normalizeLiquidAccent(state.liquidAccent));
                btn.setAttribute("aria-pressed", String(normalizeLiquidAccent(btn.dataset.liquidAccent) === normalizeLiquidAccent(state.liquidAccent)));
            });
            document.querySelectorAll(".ios-mini-screen").forEach((el) => { el.dataset.mode = state.iosMode; });
            const iosApplyLbl = document.getElementById("ios-apply-label");
            if (iosApplyLbl) iosApplyLbl.textContent = pack === "ios" ? "Aktif ✓" : "Uygula";

            document.querySelectorAll("[data-liquid-mode]").forEach((btn) => {
                const active = pack === "liquid" && btn.dataset.liquidMode === state.liquidMode;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });
            document.querySelectorAll("[data-ios-mode]").forEach((btn) => {
                const active = pack === "ios" && btn.dataset.iosMode === state.iosMode;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });
            document.querySelectorAll("[data-jellykit-mode]").forEach((btn) => {
                const active = pack === "jellykit" && btn.dataset.jellykitMode === state.jellykitMode;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", String(active));
            });

            document.querySelectorAll("#accent-swatches .swatch").forEach(btn => {
                const active = inClassic && btn.dataset.accent === state.accent;
                btn.classList.toggle("ring-2", active);
                btn.classList.toggle("ring-white", active);
            });

            syncIosGlassWidgets(pack);
            syncLiquidControls(isMobileDev);
        }

        // Mobil Arayüz Akordeon Ders Kartı Durumu
        const mobileExpandedLessons = new Set();
        let mobileAccordionWeekKey = "";
        let mobileExpandAllActive = false;

        // ---------------------------------------------------------------------
        // 11. DERS KARTLARI (LİSANSLI TAM ERİŞİM vs MİSAFİR BULANIK KİLİT)
        // ---------------------------------------------------------------------
        function updateDynamicGreeting() {
            const hour = new Date().getHours();
            const greeting = hour < 5 ? "İyi geceler," : hour < 12 ? "Günaydın," : hour < 18 ? "İyi günler," : hour < 22 ? "İyi akşamlar," : "İyi geceler,";
            const el = document.getElementById("hero-greeting");
            if (el) el.textContent = greeting;
        }

        function renderFavorites() {
            const list = document.getElementById("favorites-list");
            if (!list) return;
            const lessons = getLessons(state.userName);
            const favorites = lessons.filter(lesson => state.favoriteLessons.includes(lesson.id));
            const label = document.getElementById("favorites-count-label");
            if (label) label.textContent = `${favorites.length} konu`;
            if (!favorites.length) {
                list.innerHTML = `<div class="rounded-2xl bg-white/5 p-4 text-xs t-muted sm:col-span-2">Henüz favori konu eklemedin. Ders kartlarındaki yıldız simgesini kullanarak önemli konularını burada toplayabilirsin.</div>`;
                return;
            }
            list.innerHTML = favorites.map((lesson, index) => `
                <button type="button" class="favorite-jump" data-favorite-jump="${escapeHtml(lesson.id)}">
                    <span class="w-9 h-9 rounded-xl accent-soft flex items-center justify-center font-mono text-xs font-bold shrink-0">${String(index + 1).padStart(2, "0")}</span>
                    <span class="min-w-0 flex-1"><span class="block text-sm font-semibold t-primary truncate">${escapeHtml(lesson.title)}</span><span class="block text-[11px] t-muted truncate">${escapeHtml(lesson.tag || "Ders notu")}</span></span>
                    <svg class="w-4 h-4 accent-text shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6-6 6"/></svg>
                </button>`).join("");
        }

        // Kartı yeniden kurmadan günceller: buton ve animasyonu yerinde kalır.
        function setLessonDone(card, lesson, done) {
            const idx = state.completedLessons.indexOf(lesson.id);
            if (done === (idx !== -1)) return;
            if (done) {
                state.completedLessons.push(lesson.id);
                showToast(`"${lesson.title}" tamamlandı olarak işaretlendi!`);
                playInterfaceSound("complete");
            } else {
                state.completedLessons.splice(idx, 1);
                showToast("Konu işareti kaldırıldı.");
            }
            setProgressItemChange("lessons", lesson.id, done);

            card.classList.toggle("completed", done);
            card.querySelector("[data-done-chip]")?.remove();
            if (done) card.querySelector(".favorite-toggle")?.insertAdjacentHTML("beforebegin",
                `<span data-done-chip class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-semibold">Tamamlandı</span>`);

            mobileExpandedLessons.add(lesson.id);
            saveState();
            presenceBeat();
            updateProgressUI();
            updateResumeHook();
            updateIosStatusAndIsland();
        }

        function renderLessons() {
            const container = document.getElementById("lessons-container");
            container.innerHTML = "";
            const lessons = getVisibleLessons();
            const isGuest = !state.authorized;

            if (!isGuest && !lessons.length && contentLoading && !licenseVerified) {
                container.innerHTML = buildContentLoadingCardHtml("Ders içerikleri yükleniyor...");
                renderFavorites();
                const countEl = document.getElementById("lessons-week-count");
                if (countEl) countEl.textContent = "İçerikler yükleniyor...";
                updateResumeHook();
                updateIosStatusAndIsland();
                return;
            }

            if (state.mobileUiMode && lessons.length) {
                const wkKey = getActiveWeekId();
                if (mobileAccordionWeekKey !== wkKey) {
                    mobileAccordionWeekKey = wkKey;
                    mobileExpandedLessons.clear();
                    const firstTarget = lessons.find((l) => !l.extra && (!state.authorized || !state.completedLessons.includes(l.id))) || lessons[0];
                    if (firstTarget) mobileExpandedLessons.add(firstTarget.id);
                    mobileExpandAllActive = false;
                }
                const bar = document.createElement("div");
                bar.id = "mobile-accordion-toolbar";
                bar.className = "flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl liquid-glass text-xs";
                bar.innerHTML = `
                    <span class="t-secondary font-medium">📱 Hızlı okuma için konular başlık halinde listelenir</span>
                    <button type="button" id="mobile-toggle-all-lessons-btn" class="accent-soft px-3 py-1.5 rounded-xl font-semibold shrink-0 cursor-pointer">
                        ${mobileExpandAllActive ? "Tümünü Daralt" : "Tümünü Aç"}
                    </button>
                `;
                bar.querySelector("#mobile-toggle-all-lessons-btn").addEventListener("click", () => {
                    mobileExpandAllActive = !mobileExpandAllActive;
                    mobileExpandedLessons.clear();
                    if (mobileExpandAllActive) lessons.forEach((l) => mobileExpandedLessons.add(l.id));
                    else if (lessons[0]) mobileExpandedLessons.add(lessons[0].id);
                    renderLessons();
                });
                container.appendChild(bar);
            }

            lessons.forEach((lesson) => {
                const isExtra = !!lesson.extra;
                const isDone = !isExtra && state.authorized && state.completedLessons.includes(lesson.id);
                const isFavorite = state.favoriteLessons.includes(lesson.id);
                const isMobileCollapsed = state.mobileUiMode && !mobileExpandedLessons.has(lesson.id);
                const card = document.createElement("article");
                card.dataset.lessonId = lesson.id;
                card.className = `lesson-card liquid-glass spotlight-card rounded-3xl p-5 sm:p-7 space-y-5 ${isDone ? "completed" : ""} ${isExtra ? "extra-lesson-card" : ""} ${isMobileCollapsed ? "m-collapsed" : ""}`;

                const bindMobileCardAccordion = () => {
                    const head = card.querySelector(".mobile-card-head");
                    if (!head) return;
                    head.addEventListener("click", (ev) => {
                        if (!state.mobileUiMode) return;
                        if (ev.target.closest("button, a, input")) return;
                        const collapsed = card.classList.toggle("m-collapsed");
                        if (collapsed) mobileExpandedLessons.delete(lesson.id);
                        else mobileExpandedLessons.add(lesson.id);
                        const chip = card.querySelector(".mobile-expand-chip");
                        if (chip) chip.textContent = collapsed ? "▸ Aç" : "▾ Daralt";
                    });
                    const chipBtn = card.querySelector(".mobile-expand-chip");
                    if (chipBtn) {
                        chipBtn.addEventListener("click", (ev) => {
                            if (!state.mobileUiMode) return;
                            ev.stopPropagation();
                            const collapsed = card.classList.toggle("m-collapsed");
                            if (collapsed) mobileExpandedLessons.delete(lesson.id);
                            else mobileExpandedLessons.add(lesson.id);
                            chipBtn.textContent = collapsed ? "▸ Aç" : "▾ Daralt";
                        });
                    }
                };

                if (isGuest) {
                    card.innerHTML = `
                        <div class="mobile-card-head flex flex-wrap items-start justify-between gap-3">
                            <div class="space-y-1.5">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="px-2.5 py-1 rounded-lg ${isExtra ? "bg-amber-500/20 text-amber-500 border border-amber-400/40" : "accent-soft"} font-mono text-xs font-bold">${lesson.order}</span>
                                    <span class="text-xs font-medium t-muted uppercase tracking-wider">${lesson.tag}</span>
                                </div>
                                <h3 class="text-lg sm:text-xl font-bold t-primary">${lesson.title}</h3>
                                <p class="text-xs sm:text-sm t-secondary leading-relaxed max-w-3xl">${lesson.summary}</p>
                            </div>
                            <div class="flex items-center gap-2 shrink-0">
                                <button type="button" class="mobile-expand-chip t-secondary">${isMobileCollapsed ? "▸ Aç" : "▾ Daralt"}</button>
                                <span class="px-3 py-1 rounded-full bg-amber-500/12 border border-amber-400/30 text-amber-300 text-xs font-mono flex items-center gap-1.5">
                                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                                    </svg>
                                    Kilitli
                                </span>
                            </div>
                        </div>

                        <div class="guest-lock-zone" tabindex="0">
                            <div class="guest-blurred-content space-y-4" aria-hidden="true">
                                <div class="rounded-2xl overflow-hidden code-surface">
                                    <div class="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
                                        <div class="flex items-center gap-2">
                                            <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
                                            <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
                                            <span class="ml-2 text-[11px] font-mono text-slate-400">Program.cs</span>
                                        </div>
                                        <span class="text-[11px] font-mono text-slate-500">Korumalı</span>
                                    </div>
                                    <pre class="p-4 sm:p-5 overflow-hidden text-xs sm:text-[13px] font-mono leading-6"><code>${highlightCSharp(MASKED_CODE_PREVIEW)}</code></pre>
                                </div>
                                <div class="rounded-2xl terminal-surface p-4 space-y-2">
                                    <div class="text-[11px] font-mono accent-text">&gt;_ Konsol Çıktısı</div>
                                    <pre class="text-xs font-mono text-slate-400">[Lisans doğrulandıktan sonra canlı konsol çıktısı ve açıklamalar açılır]</pre>
                                </div>
                            </div>

                            <div class="guest-lock-overlay">
                                <div class="guest-idle-pill flex items-center gap-2 px-4 py-2 rounded-full liquid-glass-strong text-xs font-medium t-primary mb-3">
                                    <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                                    </svg>
                                    <span>Ders Notu ve Kodlar Gizlendi</span>
                                </div>
                                <button type="button" class="open-license-trigger guest-activate-btn accent-btn px-5 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                                    </svg>
                                    <span>Lisans Anahtarını Aktifleştir</span>
                                </button>
                            </div>
                        </div>

                    `;

                    bindMobileCardAccordion();
                    container.appendChild(card);
                    return;
                }

                let interactiveHtml = "";
                if (lesson.interactive === "triangle") {
                    interactiveHtml = `
                        <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-mono uppercase tracking-wider accent-text">Canlı Üçgen Simülatörü</span>
                                <span class="text-[11px] t-muted">Kenar değerlerini değiştirip test et</span>
                            </div>
                            <div class="grid grid-cols-3 gap-2.5">
                                <input type="number" id="tri-a" value="5" min="1" class="px-3 py-2 rounded-xl bg-black/25 border border-white/12 text-xs font-mono t-primary focus:outline-none focus:border-sky-400" placeholder="1. Kenar" />
                                <input type="number" id="tri-b" value="5" min="1" class="px-3 py-2 rounded-xl bg-black/25 border border-white/12 text-xs font-mono t-primary focus:outline-none focus:border-sky-400" placeholder="2. Kenar" />
                                <input type="number" id="tri-c" value="8" min="1" class="px-3 py-2 rounded-xl bg-black/25 border border-white/12 text-xs font-mono t-primary focus:outline-none focus:border-sky-400" placeholder="3. Kenar" />
                            </div>
                            <div class="flex items-center justify-between gap-3">
                                <button id="tri-run-btn" type="button" class="px-4 py-2 rounded-xl accent-soft text-xs font-semibold cursor-pointer">Çalıştır</button>
                                <div id="tri-result" class="font-mono text-xs sm:text-sm t-primary">Çıktı: <span class="accent-text font-semibold">İkizkenardır</span></div>
                            </div>
                        </div>
                    `;
                } else if (lesson.interactive === "day") {
                    interactiveHtml = `
                        <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-mono uppercase tracking-wider accent-text">Canlı switch-case Simülatörü</span>
                                <span class="text-[11px] t-muted">1-7 arası (veya hatalı) gün no gir</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-2.5">
                                <input type="number" id="day-input" value="3" class="w-28 px-3 py-2 rounded-xl bg-black/25 border border-white/12 text-xs font-mono t-primary focus:outline-none focus:border-sky-400" />
                                <button id="day-run-btn" type="button" class="px-4 py-2 rounded-xl accent-soft text-xs font-semibold cursor-pointer">Gün Bul</button>
                                <div id="day-result" class="font-mono text-xs sm:text-sm t-primary ml-auto">Çıktı: <span class="accent-text font-semibold">Çarşamba • Hafta içi</span></div>
                            </div>
                        </div>
                    `;
                }

                const hasPrograms = Array.isArray(lesson.programs) && lesson.programs.length > 0;
                const codeSectionHtml = hasPrograms ? buildProgramsHtml(lesson) : `
                    <div class="rounded-2xl overflow-hidden code-surface">
                        <div class="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
                                <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
                                <span class="ml-2 text-[11px] font-mono text-slate-400">Program.cs</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <button type="button" class="copy-code-btn px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 transition cursor-pointer">
                                    Kopyala
                                </button>
                                <button type="button" class="download-code-btn px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 flex items-center gap-1.5 transition cursor-pointer" title=".cs dosyası olarak indir">
                                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16" /></svg>İndir
                                </button>
                            </div>
                        </div>
                        <pre class="p-4 sm:p-5 overflow-x-auto text-xs sm:text-[13px] font-mono leading-6"><code>${highlightCSharp(lesson.code)}</code></pre>
                    </div>

                    <div class="rounded-2xl terminal-surface p-4 space-y-2">
                        <div class="flex items-center gap-2 text-[11px] font-mono accent-text uppercase tracking-wider">
                            <span>&gt;_</span>
                            <span>Konsol Çıktısı</span>
                        </div>
                        <pre class="text-xs font-mono leading-relaxed text-slate-300 whitespace-pre-wrap overflow-x-auto">${escapeHtml(lesson.output)}</pre>
                    </div>
                `;

                card.innerHTML = `
                    <div class="mobile-card-head flex flex-wrap items-start justify-between gap-3">
                        <div class="space-y-1.5">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="px-2.5 py-1 rounded-lg ${isExtra ? "bg-amber-500/20 text-amber-500 border border-amber-400/40" : "accent-soft"} font-mono text-xs font-bold">${lesson.order}</span>
                                <span class="text-xs font-medium t-muted uppercase tracking-wider">${lesson.tag}</span>
                            </div>
                            <h3 class="text-lg sm:text-xl font-bold t-primary">${lesson.title}</h3>
                            <p class="text-xs sm:text-sm t-secondary leading-relaxed max-w-3xl">${lesson.summary}</p>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <button type="button" class="mobile-expand-chip t-secondary">${isMobileCollapsed ? "▸ Aç" : "▾ Daralt"}</button>
                            ${isDone ? `<span data-done-chip class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-semibold">Tamamlandı</span>` : ""}
                            <button type="button" class="favorite-toggle ${isFavorite ? "accent-soft" : "bg-white/5 t-muted"}" data-favorite-id="${escapeHtml(lesson.id)}" aria-pressed="${isFavorite}" aria-label="${isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}" title="${isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}">
                                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="${isFavorite ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.75 5.58 6.16.9-4.45 4.34 1.05 6.13L12 17.06l-5.51 2.89 1.05-6.13L3.09 9.48l6.16-.9L12 3z"/></svg>
                            </button>
                        </div>
                    </div>

                    ${isExtra ? `
                    <div class="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-4 flex gap-3 items-start">
                        <span class="w-9 h-9 shrink-0 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center" aria-hidden="true">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>
                        </span>
                        <div class="space-y-1">
                            <div class="text-sm font-bold text-amber-500">Ek Bilgi &middot; Derste işlenmedi</div>
                            <p class="text-xs sm:text-sm t-secondary leading-relaxed">Bu bölüm konuyu merak edenler için eklenmiştir. Derste anlatılmadığı için çalışılması <strong class="t-primary">zorunlu değildir</strong>. Bu kart ilerleme yüzdene ve eksik konu uyarılarına dahil edilmez.</p>
                        </div>
                    </div>` : ""}

                    ${codeSectionHtml}

                    ${interactiveHtml}

                    <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                        <div class="text-xs font-semibold uppercase tracking-wider t-muted">Önemli Notlar</div>
                        <ul class="space-y-1.5 text-xs sm:text-sm t-secondary list-disc list-inside leading-relaxed">
                            ${lesson.notes.map(n => `<li>${n}</li>`).join("")}
                        </ul>
                    </div>

                    ${isExtra ? "" : `
                    <div class="pt-1"><div data-lesson-action></div></div>
                    `}
                `;

                bindMobileCardAccordion();

                card.querySelector(".favorite-toggle").addEventListener("click", () => {
                    const favoriteIndex = state.favoriteLessons.indexOf(lesson.id);
                    if (favoriteIndex === -1) {
                        state.favoriteLessons.push(lesson.id);
                        setProgressItemChange("favorites", lesson.id, true);
                        showToast(`"${lesson.title}" favorilere eklendi.`);
                    } else {
                        state.favoriteLessons.splice(favoriteIndex, 1);
                        setProgressItemChange("favorites", lesson.id, false);
                        showToast("Konu favorilerden çıkarıldı.");
                    }
                    saveState();
                    renderLessons();
                    updateProgressUI();
                    playInterfaceSound("tap");
                });

                const copyCodeBtn = card.querySelector(".copy-code-btn");
                if (copyCodeBtn) copyCodeBtn.addEventListener("click", () => {
                    copyTextSafe(lesson.code);
                });

                const downloadCodeBtn = card.querySelector(".download-code-btn");
                if (downloadCodeBtn) downloadCodeBtn.addEventListener("click", () => {
                    downloadCode(lesson.code, lesson.id.replace(/^m(\d)-/, "0$1-"), lesson.lang || "cs");
                });

                if (hasPrograms) bindPrograms(card, lesson);

                const actionSlot = card.querySelector("[data-lesson-action]");
                if (actionSlot) window.ktuLessonAction.mount(actionSlot, lesson.id, isDone, (done) => setLessonDone(card, lesson, done));

                const triBtn = card.querySelector("#tri-run-btn");
                if (triBtn) {
                    triBtn.addEventListener("click", () => {
                        const a = Number(card.querySelector("#tri-a").value);
                        const b = Number(card.querySelector("#tri-b").value);
                        const c = Number(card.querySelector("#tri-c").value);
                        let res = "";
                        if (!a || !b || !c || a <= 0 || b <= 0 || c <= 0) res = "Geçerli pozitif kenarlar gir!";
                        else if (a === b && a === c) res = "Eşkenardır";
                        else if (a === b || a === c || b === c) res = "İkizkenardır";
                        else res = "Çeşitkenar";
                        card.querySelector("#tri-result").innerHTML = `Çıktı: <span class="accent-text font-semibold">${res}</span>`;
                    });
                }

                const dayBtn = card.querySelector("#day-run-btn");
                if (dayBtn) {
                    dayBtn.addEventListener("click", () => {
                        const g = parseInt(card.querySelector("#day-input").value, 10);
                        const days = { 1: "Pazartesi", 2: "Salı", 3: "Çarşamba", 4: "Perşembe", 5: "Cuma", 6: "Cumartesi", 7: "Pazar" };
                        let out = "Hatalı gün numarası";
                        if (days[g]) out = `${days[g]} • ${g <= 5 ? "Hafta içi" : "Hafta sonu"}`;
                        card.querySelector("#day-result").innerHTML = `Çıktı: <span class="accent-text font-semibold">${out}</span>`;
                    });
                }

                container.appendChild(card);
            });

            attachCardSpotlights();
            renderFavorites();
            renderLessonsHeader(lessons.filter(l => !l.extra).length, lessons.filter(l => l.extra).length);
            updateResumeHook();
            updateIosStatusAndIsland();
        }

        function updateProgressUI() {
            const allLessons = getLessons(state.userName);
            const countableLessons = allLessons.filter(lesson => !lesson.extra);
            const total = countableLessons.length;
            const validDone = countableLessons.filter(lesson => state.completedLessons.includes(lesson.id)).length;
            const favoriteCount = allLessons.filter(lesson => state.favoriteLessons.includes(lesson.id)).length;
            const weekProgress = getWeekProgress();
            const quizQuestions = getQuizQuestions();
            const quizAnswers = weekProgress.quizAnswers;
            const answeredCountForDashboard = Object.keys(quizAnswers).length;
            const correctCountForDashboard = quizQuestions.filter(q => quizAnswers[q.id] === q.correct).length;
            const dashboardText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
            dashboardText("dashboard-lessons-done", state.authorized ? `${validDone}/${total}` : "—");
            dashboardText("dashboard-progress-percent", state.authorized ? `${Math.round((validDone / Math.max(total, 1)) * 100)}%` : "—");
            dashboardText("dashboard-favorites-count", String(favoriteCount));
            dashboardText("dashboard-quiz-score", state.authorized && answeredCountForDashboard && quizQuestions.length ? `${correctCountForDashboard}/${quizQuestions.length}` : "—");
            dashboardText("dashboard-progress-label", state.authorized ? `${validDone} / ${total} konu` : "Lisans gerekli");
            const dashFill = document.getElementById("dashboard-progress-fill");
            if (dashFill) dashFill.style.width = `${state.authorized ? Math.round((validDone / Math.max(total, 1)) * 100) : 0}%`;

            const footnote = document.getElementById("progress-footnote");

            if (!state.authorized) {
                document.getElementById("progress-percent").textContent = "Kilitli";
                document.getElementById("progress-bar-fill").style.width = "0%";
                document.getElementById("progress-count-badge").textContent = `0 / ${total} Konu`;
                document.getElementById("quiz-score-display").textContent = `Kilitli`;
                document.getElementById("quiz-mini-status").textContent = "Misafir Modu • Önizleme";
                footnote.textContent = "İlerleme takibi lisans anahtarı aktifleştirildiğinde açılır.";
                return;
            }

            const done = validDone;
            const isInitialLoading = contentLoading && !licenseVerified && total === 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            document.getElementById("progress-percent").textContent = isInitialLoading ? "..." : `${pct}%`;
            document.getElementById("progress-bar-fill").style.width = `${pct}%`;
            document.getElementById("progress-count-badge").textContent = isInitialLoading ? "Yükleniyor..." : `${done} / ${total} Konu`;
            footnote.textContent = "İlerlemen bu cihazda otomatik olarak kaydedilir.";

            const answeredCount = Object.keys(quizAnswers).length;
            document.getElementById("quiz-score-display").textContent = contentLoading && !licenseVerified
                ? "Yükleniyor..."
                : licenseVerified && quizQuestions.length ? `${correctCountForDashboard} / ${quizQuestions.length}` : "—";
            document.getElementById("quiz-mini-status").textContent =
                contentLoading && !licenseVerified ? "Test yükleniyor..."
                    : !licenseVerified ? "Test durumu doğrulanamadı"
                    : !quizQuestions.length ? "Test henüz yayınlanmadı"
                    : answeredCount > 0 ? `Test Skoru: ${correctCountForDashboard}/${quizQuestions.length}`
                    : "Test Skoru: Henüz Çözülmedi";
        }

        // ---------------------------------------------------------------------
        // 12. KOD PRATİĞİ MOTORU (MİSAFİR KİLİDİ DAHİL)
        // ---------------------------------------------------------------------
        let activePracticeIndex = 0;
        let activePracticeDraftKey = "";
        const practiceDrafts = Object.create(null);

        function renderPracticeTask(index) {
            const previousEditor = document.getElementById("practice-editor");
            if (state.authorized && activePracticeDraftKey && previousEditor) {
                practiceDrafts[activePracticeDraftKey] = previousEditor.value;
            }
            activePracticeIndex = index;
            const activeWeek = ALL_WEEKS.find(w => w.id === getActiveWeekId());
            const practiceWeekLabel = document.getElementById("practice-week-label");
            if (practiceWeekLabel) practiceWeekLabel.textContent = `Uygulama Alanı • ${activeWeek ? activeWeek.label : "Seçili Hafta"}`;
            const lockWrapper = document.getElementById("practice-lock-wrapper");
            const innerBody = document.getElementById("practice-inner-body");
            const overlay = document.getElementById("practice-guest-overlay");
            const tasks = getPracticeTasks(state.userName);
            const tabsHost = document.getElementById("practice-tabs");
            if (tabsHost) {
                tabsHost.innerHTML = tasks.map((task, i) => `<button type="button" data-task="${i}" class="practice-tab px-3.5 py-2 rounded-xl text-xs font-semibold ${i === index ? "accent-soft" : "bg-white/5 border border-white/10 t-secondary"} cursor-pointer">Görev ${i + 1}</button>`).join("");
            }

            if (!state.authorized) {
                lockWrapper.classList.add("guest-lock-zone");
                innerBody.classList.add("guest-blurred-content");
                overlay.classList.remove("hidden");
                document.getElementById("practice-title").textContent = `Görev ${index + 1}: Lisans Korumalı Uygulama`;
                document.getElementById("practice-desc").textContent = "Bu görev içeriği ve canlı C# doğrulama editörü lisans anahtarı aktifleştirildiğinde açılır.";
                document.getElementById("practice-badge").textContent = "Kilitli";
                document.getElementById("practice-editor").value = "// Lisans Korumalı Kod Pratiği\nConsole.WriteLine(\"Önizleme Modu\");";
                document.getElementById("practice-hint-box").classList.add("hidden");
                document.getElementById("practice-feedback").classList.add("hidden");
                return;
            }

            lockWrapper.classList.remove("guest-lock-zone");
            innerBody.classList.remove("guest-blurred-content");
            overlay.classList.add("hidden");

            const task = tasks[index];
            if (!task) {
                activePracticeDraftKey = `${getActiveWeekId()}:${index}`;
                document.getElementById("practice-title").textContent = `Görev ${index + 1}: Henüz eklenmedi`;
                document.getElementById("practice-desc").textContent = "Bu hafta için kod pratiği görevleri henüz tanımlanmamış.";
                document.getElementById("practice-badge").textContent = "Hazırlanıyor";
                document.getElementById("practice-editor").value = "";
                document.getElementById("practice-hint-box").classList.add("hidden");
                document.getElementById("practice-feedback").classList.add("hidden");
                return;
            }

            document.getElementById("practice-title").textContent = task.title;
            document.getElementById("practice-desc").textContent = task.desc;

            const isDone = getWeekProgress().completedTasks.includes(index);
            const badge = document.getElementById("practice-badge");
            badge.textContent = isDone ? "Tamamlandı (yapı kontrolü)" : "Bekliyor";
            badge.className = isDone
                ? "text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400"
                : "text-[11px] font-mono px-2.5 py-1 rounded-full bg-white/10 t-muted";

            const editor = document.getElementById("practice-editor");
            activePracticeDraftKey = `${getActiveWeekId()}:${index}`;
            editor.value = practiceDrafts[activePracticeDraftKey] || "";

            document.getElementById("practice-hint-box").classList.add("hidden");
            document.getElementById("practice-hint-text").textContent = task.hint;
            document.getElementById("practice-feedback").classList.add("hidden");
        }


        // ---------------------------------------------------------------------
        // 13. HAFTALIK TEST (QUIZ — MİSAFİR KİLİDİ DAHİL)
        // ---------------------------------------------------------------------
        function renderQuiz() {
            const container = document.getElementById("quiz-container");
            container.innerHTML = "";

            const weekId = getActiveWeekId();
            const activeWeek = ALL_WEEKS.find(w => w.id === weekId);
            const weekLabel = activeWeek ? activeWeek.label : "Seçili Hafta";
            const questions = getQuizQuestions(weekId);
            const weekProgress = getWeekProgress(weekId);
            const answers = weekProgress.quizAnswers;
            const title = document.getElementById("quiz-week-title");
            const description = document.getElementById("quiz-week-description");
            if (title) title.textContent = `${weekLabel} Pekiştirme Testi`;
            const loading = !!(state.authorized && contentLoading && !licenseVerified);
            if (description) {
                if (!state.authorized) {
                    description.textContent = "Test içeriği lisans korumalıdır. Soru sayısı ve içerik lisans doğrulandıktan sonra görüntülenebilir.";
                } else if (loading) {
                    description.textContent = "Seçili haftanın test durumu yükleniyor...";
                } else if (!licenseVerified) {
                    description.textContent = "Test içeriği henüz doğrulanamadı.";
                } else if (questions.length) {
                    description.textContent = `${questions.length} soru ile ${weekLabel.toLocaleLowerCase("tr-TR")} konularını pekiştir. Cevapların anında kaydedilir.`;
                } else {
                    description.textContent = `${weekLabel} için test soruları henüz yayınlanmadı.`;
                }
            }

            if (!state.authorized) {
                const lockZone = document.createElement("div");
                lockZone.className = "guest-lock-zone";
                lockZone.setAttribute("tabindex", "0");

                const dummyQuestionsHtml = [1, 2, 3].map(n => `
                    <div class="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                        <div class="flex items-start gap-3">
                            <span class="px-2.5 py-1 rounded-lg accent-soft font-mono text-xs font-bold shrink-0">—</span>
                            <div class="text-sm font-semibold t-primary">Örnek yer tutucu — lisans korumalı test içeriği.</div>
                        </div>
                        <div class="grid sm:grid-cols-2 gap-2.5">
                            <div class="px-4 py-3 rounded-xl border border-white/10 bg-black/15 text-xs font-mono t-secondary">A) Korumalı seçenek metni</div>
                            <div class="px-4 py-3 rounded-xl border border-white/10 bg-black/15 text-xs font-mono t-secondary">B) Korumalı seçenek metni</div>
                            <div class="px-4 py-3 rounded-xl border border-white/10 bg-black/15 text-xs font-mono t-secondary">C) Korumalı seçenek metni</div>
                            <div class="px-4 py-3 rounded-xl border border-white/10 bg-black/15 text-xs font-mono t-secondary">D) Korumalı seçenek metni</div>
                        </div>
                    </div>
                `).join("");

                lockZone.innerHTML = `
                    <div class="guest-blurred-content space-y-4" aria-hidden="true">
                        ${dummyQuestionsHtml}
                    </div>
                    <div class="guest-lock-overlay">
                        <div class="guest-idle-pill flex items-center gap-2 px-4 py-2 rounded-full liquid-glass-strong text-xs font-medium t-primary mb-3">
                            <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                            </svg>
                            <span>Pekiştirme Testi Lisans Korumalı</span>
                        </div>
                        <button type="button" class="open-license-trigger guest-activate-btn accent-btn px-5 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                            </svg>
                            <span>Lisans Anahtarını Aktifleştir</span>
                        </button>
                    </div>
                `;
                container.appendChild(lockZone);
                return;
            }

            if (loading) {
                container.innerHTML = buildContentLoadingCardHtml("Test soruları yükleniyor...", "Seçili haftanın pekiştirme soruları hazırlanıyor.", "p-7 rounded-2xl bg-white/5 border border-white/10");
                return;
            }
            if (!licenseVerified) {
                container.innerHTML = '<div class="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm t-secondary">Test içeriği doğrulanamadı. Lisans ve bağlantı durumunu kontrol et.</div>';
                return;
            }
            if (!questions.length) {
                container.innerHTML = `<div class="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm t-secondary">${escapeHtml(weekLabel)} için test soruları henüz yayınlanmadı.</div>`;
                return;
            }

            questions.forEach((q, qIdx) => {
                const selected = answers[q.id];
                const hasAnswered = selected !== undefined;

                const box = document.createElement("div");
                box.className = "p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4";

                const optsHtml = q.options.map((opt, oIdx) => {
                    let styleCls = "bg-black/15 border-white/10 hover:border-white/25 t-primary";
                    if (hasAnswered) {
                        if (oIdx === q.correct) {
                            styleCls = "bg-emerald-500/18 border-emerald-500/50 text-emerald-300";
                        } else if (oIdx === selected && selected !== q.correct) {
                            styleCls = "bg-rose-500/18 border-rose-500/50 text-rose-300";
                        } else {
                            styleCls = "bg-black/10 border-white/5 opacity-60 t-secondary";
                        }
                    }
                    const letter = String.fromCharCode(65 + oIdx);
                    return `
                        <button type="button" data-opt="${oIdx}" class="quiz-opt w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-mono transition flex items-center gap-3 cursor-pointer ${styleCls}">
                            <span class="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold shrink-0">${letter}</span>
                            <span>${escapeHtml(opt)}</span>
                        </button>
                    `;
                }).join("");

                box.innerHTML = `
                    <div class="flex items-start gap-3">
                        <span class="px-2.5 py-1 rounded-lg accent-soft font-mono text-xs font-bold shrink-0">S${qIdx + 1}</span>
                        <h4 class="text-sm sm:text-base font-semibold t-primary leading-snug">${escapeHtml(q.question)}</h4>
                    </div>
                    <div class="grid sm:grid-cols-2 gap-2.5">${optsHtml}</div>
                    ${hasAnswered ? `
                        <div class="p-3.5 rounded-xl text-xs leading-relaxed ${
                            selected === q.correct
                                ? "bg-emerald-500/12 border border-emerald-500/30 text-emerald-300"
                                : "bg-amber-500/12 border border-amber-500/30 text-amber-200"
                        }">
                            <strong>${selected === q.correct ? "Doğru!" : "Açıklama:"}</strong> ${q.explanation}
                        </div>
                    ` : ""}
                `;

                box.querySelectorAll(".quiz-opt").forEach(btn => {
                    btn.addEventListener("click", () => {
                        const chosen = parseInt(btn.dataset.opt, 10);
                        answers[q.id] = chosen;
                        saveState();
                        renderQuiz();
                        updateProgressUI();
                    });
                });

                container.appendChild(box);
            });
        }

        function refreshAllViews() {
            applySettings();
            updateLicenseUI();
            renderLessons();
            renderPracticeTask(activePracticeIndex);
            renderQuiz();
            updateProgressUI();
            renderNotifications();
            renderHomeExamCountdown();
            renderExamSchedulePage();
            renderFinalPrepPage();
        }

        // ---------------------------------------------------------------------
        // 13.5. SAYFA GEÇİŞİ, SINAV SAYACI, BİLDİRİM MERKEZİ VE EKSİK HAFTA UYARISI
        // ---------------------------------------------------------------------
        let currentPageView = "home";
        let currentExamFilter = "all";
        let currentExamTypeFilter = "all";


        // ---------------------------------------------------------------------
        // FİNAL HAZIRLIK ARAYÜZÜ • Yerel ilerleme, görev editörü ve 53 soruluk test
        // ---------------------------------------------------------------------
        function loadFinalPrepState() {
            try {
                const raw = JSON.parse(localStorage.getItem(FINAL_PREP_STORAGE_KEY) || "{}");
                return {
                    answers: raw && raw.answers && typeof raw.answers === "object" ? raw.answers : {},
                    drafts: raw && raw.drafts && typeof raw.drafts === "object" ? raw.drafts : {},
                    completed: raw && Array.isArray(raw.completed) ? raw.completed : [],
                    answersResetAt: raw && Number.isFinite(raw.answersResetAt) ? raw.answersResetAt : 0
                };
            } catch (e) { return { answers: {}, drafts: {}, completed: [], answersResetAt: 0 }; }
        }
        let finalPrepState = loadFinalPrepState();
        const finalPrepUi = { mode: "code", taskIndex: 0, filter: "all" };
        function saveFinalPrepState() {
            try { localStorage.setItem(FINAL_PREP_STORAGE_KEY, JSON.stringify(finalPrepState)); }
            catch (e) { showToast("Sınava hazırlık ilerlemesi bu cihazda kaydedilemedi.", true); }
            scheduleProgressSync();
        }
        function prepLevelClass(level) {
            return level === "Kolay" ? "prep-level-easy" : level === "Zor" ? "prep-level-hard" : "prep-level-medium";
        }
        let examSession = null;
        let inviteGeneration = 0;
        function stopInvite() {
            inviteGeneration++;
            if (!examSession) return;
            clearInterval(examSession.clock);
            clearInterval(examSession.poll);
            examSession = null;
            FINAL_PREP_TASKS = [];
            FINAL_PREP_QUESTIONS = [];
            for (const id of ["prep-task-list", "prep-task-title", "prep-task-desc", "prep-task-hint",
                "prep-task-feedback", "prep-quiz-container"]) document.getElementById(id).replaceChildren();
            document.getElementById("prep-code-editor").value = "";
            updateLicenseUI();
            renderFinalPrepPage();
        }
        function inviteBanner() {
            if (!examSession) return;
            const minutes = Math.max(0, Math.ceil((examSession.until - Date.now()) / 60000));
            const time = [Math.floor(minutes / 1440) + " gün", Math.floor(minutes / 60) % 24 + " saat",
                minutes % 60 + " dk"].filter(part => !part.startsWith("0 ")).join(" ");
            document.getElementById("guest-banner-title").textContent = "Sınava Hazırlık";
            document.getElementById("guest-banner-description").textContent = "· " + time + " kaldı";
            if (!demoMode) {
                document.getElementById("nav-license-text").textContent = "Sınav Misafiri";
                document.getElementById("drawer-license-desc").textContent = "Sınava hazırlık açık. Diğer içerikler için lisans anahtarı gir.";
            }
        }
        async function enterInvite() {
            if (!location.hash.startsWith("#sinav/")) return;
            if (state.authorized && !demoMode) {
                switchPageView("prep");
                return;
            }
            stopInvite();
            const generation = inviteGeneration;
            const examToken = location.hash.slice(7);
            const deviceId = getDeviceId();
            async function refresh(checkOnly) {
                const sent = Date.now();
                const result = await requestContentApi({ examToken, deviceId, checkOnly });
                if (generation !== inviteGeneration || (state.authorized && !demoMode)) return;
                if (!result.ok || !(result.remaining > Date.now() - sent)) {
                    stopInvite();
                    const message = result.message || "Sınav erişimi sona erdi.";
                    const box = document.getElementById("key-error-box");
                    box.textContent = message;
                    box.classList.remove("hidden");
                    showToast(message, true);
                    return;
                }
                if (checkOnly) {
                    examSession.until = sent + result.remaining;
                    return;
                }
                FINAL_PREP_TASKS = result.tasks;
                FINAL_PREP_QUESTIONS = result.questions;
                if (!demoMode) state.guestMode = true;
                examSession = {
                    until: sent + result.remaining,
                    clock: setInterval(() => {
                        if (Date.now() >= examSession.until) {
                            stopInvite();
                            showToast("Sınav erişimi sona erdi.", true);
                        } else inviteBanner();
                    }, 1000),
                    poll: setInterval(() => refresh(true), 30000)
                };
                document.body.classList.remove("content-locked");
                document.getElementById("key-modal").classList.add("hidden");
                document.getElementById("key-modal").classList.remove("flex");
                updateLicenseUI();
                switchPageView("prep");
            }
            await refresh(false);
        }

        function renderFinalPrepPage() {
            const content = document.getElementById("prep-content");
            const lock = document.getElementById("prep-guest-lock");
            if (!content || !lock) return;
            if (!state.authorized && !examSession) {
                content.classList.add("hidden");
                lock.classList.remove("hidden");
                return;
            }
            lock.classList.add("hidden");
            content.classList.remove("hidden");
            document.querySelectorAll("[data-prep-mode]").forEach((btn) => {
                const active = btn.dataset.prepMode === finalPrepUi.mode;
                btn.className = "prep-mode-btn px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer " + (active ? "accent-soft" : "bg-white/5 border border-white/10 t-secondary");
            });
            document.getElementById("prep-code-panel").classList.toggle("hidden", finalPrepUi.mode !== "code");
            document.getElementById("prep-test-panel").classList.toggle("hidden", finalPrepUi.mode !== "test");
            renderFinalPrepTask();
            renderFinalPrepTest();
        }
        function renderFinalPrepTask() {
            const list = document.getElementById("prep-task-list");
            const task = FINAL_PREP_TASKS[finalPrepUi.taskIndex] || FINAL_PREP_TASKS[0];
            if (!task) return;
            list.innerHTML = FINAL_PREP_TASKS.map((item, i) => {
                const done = finalPrepState.completed.includes(item.id);
                const active = i === finalPrepUi.taskIndex;
                return `<button type="button" data-prep-task="${i}" class="text-left min-w-[170px] lg:min-w-0 p-3 rounded-xl border transition ${active ? "accent-soft border-white/20" : "bg-white/5 border-white/10 hover:bg-white/10"}"><span class="flex items-center justify-between gap-2"><span class="text-[11px] font-mono t-muted">GÖREV ${String(i + 1).padStart(2, "0")}</span><span class="text-[10px] ${done ? "text-emerald-400" : "t-muted"}">${done ? "✓" : prepLevelClass(item.level).includes("hard") ? "ZOR" : item.level.toUpperCase()}</span></span><span class="block text-xs font-semibold t-primary mt-1 leading-snug">${escapeHtml(item.title.replace(/^\d+\.\s*/, ""))}</span></button>`;
            }).join("");
            document.getElementById("prep-task-title").textContent = task.title;
            document.getElementById("prep-task-desc").textContent = task.desc;
            const level = document.getElementById("prep-task-level");
            level.textContent = task.level.toUpperCase();
            level.className = "prep-level-pill " + prepLevelClass(task.level);
            document.getElementById("prep-task-completed").textContent = String(finalPrepState.completed.length);
            const editor = document.getElementById("prep-code-editor");
            editor.value = finalPrepState.drafts[task.id] || "";
            document.getElementById("prep-task-hint").textContent = task.hint;
            document.getElementById("prep-task-hint").classList.add("hidden");
            document.getElementById("prep-task-status").textContent = finalPrepState.completed.includes(task.id) ? "Tamamlandı ✓ (yapı kontrolü)" : "Henüz tamamlanmadı";
            document.getElementById("prep-task-feedback").classList.add("hidden");
        }
        function renderFinalPrepTest() {
            const host = document.getElementById("prep-quiz-container");
            if (!host) return;
            const answers = finalPrepState.answers || {};
            const answered = Object.keys(answers).filter((id) => FINAL_PREP_QUESTIONS.some((q) => q.id === id)).length;
            const correct = FINAL_PREP_QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
            document.getElementById("prep-test-score").textContent = `${correct} / ${FINAL_PREP_QUESTIONS.length}`;
            document.getElementById("prep-test-progress").textContent = `${answered} / ${FINAL_PREP_QUESTIONS.length} cevaplandı`;
            document.getElementById("prep-count-easy").textContent = String(FINAL_PREP_QUESTIONS.filter((q) => q.level === "Kolay").length);
            document.getElementById("prep-count-medium").textContent = String(FINAL_PREP_QUESTIONS.filter((q) => q.level === "Orta").length);
            document.getElementById("prep-count-hard").textContent = String(FINAL_PREP_QUESTIONS.filter((q) => q.level === "Zor").length);
            document.querySelectorAll("[data-prep-filter]").forEach((btn) => {
                const active = btn.dataset.prepFilter === finalPrepUi.filter;
                btn.className = "px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer " + (active ? "accent-soft" : "bg-white/5 border border-white/10 t-secondary");
            });
            const questions = FINAL_PREP_QUESTIONS.filter((q) => finalPrepUi.filter === "all" || q.level === finalPrepUi.filter);
            host.innerHTML = questions.map((q) => {
                const selected = answers[q.id];
                const hasAnswered = selected !== undefined;
                const number = FINAL_PREP_QUESTIONS.findIndex((x) => x.id === q.id) + 1;
                const opts = q.options.map((opt, i) => {
                    let cls = "bg-black/10 border-white/10 hover:border-white/25 t-primary";
                    if (hasAnswered) {
                        if (i === q.correct) cls = "bg-emerald-500/12 border-emerald-500/45 text-emerald-300";
                        else if (i === selected) cls = "bg-rose-500/12 border-rose-500/45 text-rose-300";
                        else cls = "bg-black/5 border-white/5 opacity-55 t-secondary";
                    }
                    return `<button type="button" data-prep-q="${q.id}" data-prep-opt="${i}" ${hasAnswered ? "disabled" : ""} class="prep-question-option w-full h-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-start gap-3 ${cls}"><span class="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-[11px] font-bold shrink-0">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(opt)}</span></button>`;
                }).join("");
                const feedback = hasAnswered ? `<div class="rounded-xl p-3.5 text-xs leading-relaxed ${selected === q.correct ? "bg-emerald-500/10 border border-emerald-500/25 text-emerald-300" : "bg-amber-500/10 border border-amber-500/25 text-amber-200"}"><strong>${selected === q.correct ? "Doğru cevap." : "Doğru yanıt: " + String.fromCharCode(65 + q.correct) + "."}</strong> ${escapeHtml(q.explanation)}</div>` : "";
                return `<article class="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4"><div class="flex items-start gap-3"><span class="px-2.5 py-1 rounded-lg accent-soft font-mono text-xs font-bold shrink-0">S${String(number).padStart(2, "0")}</span><span class="prep-level-pill ${prepLevelClass(q.level)}">${q.level.toUpperCase()}</span><h3 class="text-sm sm:text-base font-semibold t-primary leading-snug">${escapeHtml(q.question)}</h3></div><div class="grid sm:grid-cols-2 gap-2.5">${opts}</div>${feedback}</article>`;
            }).join("");
            if (!questions.length) host.innerHTML = `<div class="p-5 rounded-2xl bg-white/5 border border-white/10 text-sm t-secondary">Bu zorluk düzeyinde soru bulunamadı.</div>`;
        }
        function checkFinalPrepTask() {
            const task = FINAL_PREP_TASKS[finalPrepUi.taskIndex];
            const code = document.getElementById("prep-code-editor").value;
            const feedback = document.getElementById("prep-task-feedback");
            if (!task) return;
            const result = validateFinalPrepCode(task.checks, code);
            if (!result.ok) {
                feedback.className = "rounded-2xl p-4 text-xs leading-relaxed bg-rose-500/10 border border-rose-500/25 text-rose-300";
                feedback.innerHTML = result.missing?.length
                    ? `<strong>Henüz tamamlanmadı.</strong><div class="mt-2">Kontrol edilmesi gerekenler:</div><ul class="list-disc list-inside mt-1">${result.missing.map((x) => `<li>${escapeHtml(x.label)}</li>`).join("")}</ul>`
                    : `<strong>${escapeHtml(result.msg)}</strong>`;
                feedback.insertAdjacentHTML("beforeend", '<div class="mt-2 opacity-80">Bu yerel yapı kontrolü gerçek C# derlemesi veya kod çalıştırma yapmaz.</div>');
                feedback.classList.remove("hidden"); return;
            }
            if (!finalPrepState.completed.includes(task.id)) finalPrepState.completed.push(task.id);
            saveFinalPrepState();
            feedback.className = "rounded-2xl p-4 text-xs leading-relaxed bg-emerald-500/10 border border-emerald-500/25 text-emerald-300";
            feedback.innerHTML = `<strong>Temel yapı kontrolü başarılı.</strong><div class="mt-1">Görevde istenen yapılar kodunda bulundu; çözümün doğruluğu kesinleşmemiştir.</div><div class="mt-3 font-semibold t-primary">Beklenen örnek çıktı (görev simülasyonu)</div><pre class="mt-1 p-3 rounded-xl terminal-surface text-slate-200 font-mono whitespace-pre-wrap">&gt;_ ${escapeHtml(task.sampleOut ?? "Örnek çıktı yok.")}</pre><div class="mt-2 opacity-80">Not: Gösterilen çıktı senin kodunun gerçek çıktısı değildir. Kod derlenmedi ve çalıştırılmadı.</div>`;
            feedback.classList.remove("hidden");
            document.getElementById("prep-task-completed").textContent = String(finalPrepState.completed.length);
            document.getElementById("prep-task-status").textContent = "Tamamlandı ✓ (yapı kontrolü)";
            renderFinalPrepTaskListOnly();
        }
        function renderFinalPrepTaskListOnly() {
            const list = document.getElementById("prep-task-list");
            if (!list) return;
            list.querySelectorAll("[data-prep-task]").forEach((btn) => {
                const item = FINAL_PREP_TASKS[Number(btn.dataset.prepTask)];
                if (item && finalPrepState.completed.includes(item.id)) {
                    const status = btn.querySelector("span.flex span:last-child");
                    if (status) { status.textContent = "✓"; status.className = "text-[10px] text-emerald-400"; }
                }
            });
        }
        function selectFinalPrepTask(index) {
            const editor = document.getElementById("prep-code-editor");
            const current = FINAL_PREP_TASKS[finalPrepUi.taskIndex];
            if (current && editor) { finalPrepState.drafts[current.id] = editor.value; saveFinalPrepState(); }
            finalPrepUi.taskIndex = Math.max(0, Math.min(index, FINAL_PREP_TASKS.length - 1));
            renderFinalPrepTask();
        }
        function switchFinalPrepMode(mode) {
            finalPrepUi.mode = mode === "test" ? "test" : "code";
            renderFinalPrepPage();
        }

        function switchPageView(page, scrollTargetId = null) {
            if (examSession && !state.authorized && page !== "home" && page !== "prep") return openLicenseModal(true);
            currentPageView = page;
            if (page !== "home") cancelWeekTransitions();
            const views = {
                home: document.getElementById("home-page-view"),
                exams: document.getElementById("exam-page-view"),
                prep: document.getElementById("prep-page-view"),
                study: document.getElementById("study-page-view")
            };
            Object.entries(views).forEach(([key, node]) => { if (node) node.classList.toggle("hidden", key !== page); });
            setStudyNav(false); closeStudyMenus();
            const navExamsBtn = document.getElementById("nav-exams-btn");
            const mobileHome = document.getElementById("mobile-tab-home");
            const mobileExams = document.getElementById("mobile-tab-exams");
            navExamsBtn.classList.toggle("accent-soft", page === "exams");
            mobileHome.className = "py-2 px-3 rounded-xl text-xs font-semibold " + (page === "home" || page === "prep" ? "accent-soft" : "liquid-glass t-secondary") + " text-center cursor-pointer transition";
            mobileExams.className = "py-2 px-3 rounded-xl text-xs font-semibold " + (page === "exams" ? "accent-soft" : "liquid-glass t-secondary") + " flex items-center justify-center gap-2 cursor-pointer transition";

            if (page === "exams") syncDockActiveTab("exams");
            else if (page === "prep") syncDockActiveTab("prep");
            else if (page === "study") syncDockActiveTab("study");
            else if (scrollTargetId === "practice-section") syncDockActiveTab("practice");
            else syncDockActiveTab("lessons");

            if (page === "exams") renderExamSchedulePage();
            if (page === "home") renderHomeExamCountdown();
            if (page === "prep") renderFinalPrepPage();
            if (scrollTargetId && page === "home") {
                setTimeout(() => {
                    const target = document.getElementById(scrollTargetId);
                    if (target) target.scrollIntoView({ behavior: scrollMode(), block: "start" });
                }, 50);
            } else {
                window.scrollTo({ top: 0, behavior: scrollMode() });
            }
        }

        // ===== WEB UI 16: Yanlışlarım • Hatayı Bul • Flashcard =====
        
        
        const studyUi = { mode: "wrong", sel: new Set(), bugIdx: 0, fcIdx: 0, fcDeck: null, fcSig: "" };
        const stEl = (id) => document.getElementById(id);
        const stNone = (t) => `<div class="liquid-glass rounded-3xl p-8 text-center text-sm t-secondary">${t}</div>`;
        function studyLoad() { try { const d = JSON.parse(localStorage.getItem(STUDY_KEY) || "{}"); return { cleared: d.cleared || {}, bug: d.bug || {} }; } catch (e) { return { cleared: {}, bug: {} }; } }
        function studySave(d) {
            try { localStorage.setItem(STUDY_KEY, JSON.stringify(d)); }
            catch (error) { console.warn("Çalışma ilerlemesi yerel depolamaya yazılamadı:", error); }
            scheduleProgressSync();
        }
        function studyWeeks() { return (PUBLISHED_WEEKS || []).filter((w) => w && w.id); }
        function studyActiveIds() { const all = studyWeeks().map((w) => w.id); const pick = all.filter((id) => studyUi.sel.has(id)); return pick.length ? pick : all; }
        function studyWeekLabel(id) { const w = studyWeeks().find((x) => x.id === id); return w ? w.label : id; }

        function closeStudyMenus() {
            const dd = stEl("nav-dd-study"), mm = stEl("mobile-study-menu"), b = stEl("nav-dd-btn"), menu = stEl("nav-dd-menu");
            if (dd) dd.classList.remove("open");
            if (menu) menu.classList.remove("open");
            if (b) b.setAttribute("aria-expanded", "false");
            if (mm) mm.classList.add("hidden");
        }
        function setStudyNav(active) {
            const b = stEl("nav-dd-btn"); if (b) b.classList.toggle("accent-soft", active);
            const mt = stEl("mobile-tab-study");
            if (mt) mt.className = "py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition " + (active ? "accent-soft" : "liquid-glass t-secondary");
            if (active) {
                const off = "py-2 px-3 rounded-xl text-xs font-semibold liquid-glass t-secondary flex items-center justify-center gap-2 cursor-pointer transition";
                const mh = stEl("mobile-tab-home"), me = stEl("mobile-tab-exams"), ne = stEl("nav-exams-btn");
                if (mh) mh.className = off; if (me) me.className = off; if (ne) ne.classList.remove("accent-soft");
            }
        }
        function openStudy(mode) {
            if (examSession && !state.authorized) return openLicenseModal(true);
            if (mode) studyUi.mode = mode;
            currentPageView = "study";
            cancelWeekTransitions();
            stEl("home-page-view").classList.add("hidden");
            stEl("exam-page-view").classList.add("hidden");
            stEl("prep-page-view").classList.add("hidden");
            stEl("study-page-view").classList.remove("hidden");
            closeStudyMenus(); setStudyNav(true); renderStudy();
            syncDockActiveTab("study");
            window.scrollTo({ top: 0, behavior: scrollMode() });
        }

        function studyChips() {
            const box = stEl("study-week-chips"), weeks = studyWeeks();
            if (!box) return;
            if (weeks.length < 2) { box.innerHTML = ""; return; }
            const chip = (id, label, on) => `<button type="button" data-st-week="${escapeHtml(id)}" class="liquid-glass px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${on ? "accent-soft" : "t-secondary"}">${escapeHtml(label)}</button>`;
            box.innerHTML = `<span class="text-[11px] font-mono uppercase tracking-wider t-muted mr-1">Haftalar</span>` + chip("__all", "Tümü", studyUi.sel.size === 0) + weeks.map((w) => chip(w.id, w.label, studyUi.sel.has(w.id))).join("");
        }
        function renderStudy() {
            document.querySelectorAll("[data-st-tab]").forEach((b) => {
                const on = b.dataset.stTab === studyUi.mode;
                b.className = "liquid-glass px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition " + (on ? "accent-soft" : "bg-white/5 t-secondary hover:bg-white/10");
            });
            studyChips();
            const body = stEl("study-body");
            if (!state.authorized) {
                body.innerHTML = `<div class="liquid-glass rounded-3xl p-8 text-center space-y-4"><div class="text-sm t-secondary">Bu bölüm lisans korumalı içeriktir.</div><button type="button" data-st-unlock class="px-4 py-2 rounded-xl accent-soft text-xs font-semibold cursor-pointer">Lisans Anahtarı Gir</button></div>`;
                return;
            }
            if (studyUi.mode === "bug") renderBug(body); else if (studyUi.mode === "flash") renderFlash(body); else renderWrong(body);
        }

        // ---- Yanlışlarım ----
        function renderWrong(body) {
            const st = studyLoad(); const items = []; let answered = 0;
            studyActiveIds().forEach((wid) => {
                const ans = getWeekProgress(wid).quizAnswers || {};
                (WEEKLY_QUIZ_QUESTIONS[wid] || []).forEach((q) => {
                    if (ans[q.id] === undefined) return; answered++;
                    if (ans[q.id] !== q.correct && !st.cleared[wid + ":" + q.id]) items.push({ t: "quiz", wid, q, mine: ans[q.id] });
                });
                (BUG_HUNT[wid] || []).forEach((b) => { const r = st.bug[wid + ":" + b.id]; if (r) answered++; if (r && r.r === "wrong") items.push({ t: "bug", wid, b }); });
            });
            if (!items.length) { body.innerHTML = stNone(answered ? "Şu an yanlışın yok. Yeni sorular çözdükçe hatalı olanlar burada toplanır." : "Henüz test veya hata bulma sorusu çözmedin. Yanlış yaptıkların burada listelenir."); return; }
            body.innerHTML = `<div class="text-xs font-mono t-muted"><span id="st-wrong-count">${items.length}</span> yanlış • doğru çözdükçe listeden düşer</div>` + items.map((it) => {
                const tag = `<span class="px-2 py-0.5 rounded-md accent-soft font-mono text-[10px] font-bold">${it.t === "quiz" ? "TEST" : "HATA BUL"} • ${escapeHtml(studyWeekLabel(it.wid))}</span>`;
                if (it.t === "bug") return `<div class="space-y-2.5" data-st-item><div class="liquid-glass rounded-2xl p-5 space-y-3">${tag}<div class="text-sm font-semibold t-primary">${escapeHtml(it.b.title)} — ${escapeHtml(it.b.goal)}</div></div><button type="button" data-st-bugopen="${escapeHtml(it.wid + "|" + it.b.id)}" class="liquid-glass px-4 py-2 rounded-xl text-xs font-semibold t-secondary cursor-pointer">Tekrar dene</button></div>`;
                return `<div class="space-y-2.5" data-st-item data-st-q="${escapeHtml(it.wid + "|" + it.q.id)}"><div class="liquid-glass rounded-2xl p-5 space-y-3">${tag}<div class="text-sm font-semibold t-primary">${escapeHtml(it.q.question)}</div><div class="text-[11px] text-rose-400">Önceki cevabın: ${escapeHtml(it.q.options[it.mine] ?? "—")}</div><div class="st-fb hidden text-xs leading-relaxed t-secondary"></div></div><div class="grid sm:grid-cols-2 gap-2.5">${it.q.options.map((o, i) => `<button type="button" data-st-opt="${i}" class="liquid-glass text-left px-4 py-3 rounded-xl text-xs font-mono t-secondary cursor-pointer">${escapeHtml(o)}</button>`).join("")}</div></div>`;
            }).join("");
        }
        function studyPickOpt(btn) {
            const card = btn.closest("[data-st-q]"); if (!card || card.dataset.done) return;
            const [wid, qid] = card.dataset.stQ.split("|");
            const q = (WEEKLY_QUIZ_QUESTIONS[wid] || []).find((x) => x.id === qid); if (!q) return;
            const fb = card.querySelector(".st-fb"); fb.classList.remove("hidden");
            if (+btn.dataset.stOpt === q.correct) {
                btn.classList.add("st-ok"); card.dataset.done = "1";
                card.querySelectorAll("[data-st-opt]").forEach((b) => b.disabled = true);
                const st = studyLoad(); st.cleared[wid + ":" + qid] = true; studySave(st);
                fb.innerHTML = `<strong class="text-emerald-400">Doğru, listeden kaldırıldı.</strong> ${escapeHtml(q.explanation || "")}`;
                const c = stEl("st-wrong-count"); if (c) c.textContent = String(Math.max(0, (+c.textContent || 1) - 1));
            } else {
                btn.classList.add("st-bad"); btn.disabled = true;
                fb.innerHTML = `<strong class="text-rose-400">Yanlış, tekrar dene.</strong>`;
            }
        }

        // ---- Hatayı Bul ----
        function bugDeck() { const o = []; studyActiveIds().forEach((wid) => (BUG_HUNT[wid] || []).forEach((b) => o.push({ wid, b }))); return o; }
        function renderBug(body) {
            const deck = bugDeck();
            if (!deck.length) { body.innerHTML = stNone("Seçili haftalar için henüz hata bulma sorusu yok."); return; }
            if (studyUi.bugIdx >= deck.length || studyUi.bugIdx < 0) studyUi.bugIdx = 0;
            const { wid, b } = deck[studyUi.bugIdx]; const st = studyLoad(); const res = st.bug[wid + ":" + b.id];
            const solved = deck.filter((d) => (st.bug[d.wid + ":" + d.b.id] || {}).r === "ok").length;
            const lines = b.code.map((ln, i) => {
                const n = i + 1; let cls = "bug-line t-primary";
                if (res) { if (b.bug.includes(n)) cls += " is-bug"; else if (res.l === n) cls += " is-wrong"; }
                return `<button type="button" class="${cls}" data-st-line="${n}" ${res ? "disabled" : ""}><span class="bug-no">${n}</span><code>${escapeHtml(ln) || "&nbsp;"}</code></button>`;
            }).join("");
            const result = res ? `<div class="liquid-glass rounded-2xl p-5 space-y-3"><div class="text-sm font-semibold ${res.r === "ok" ? "text-emerald-400" : "text-rose-400"}">${res.r === "ok" ? "Doğru, hatayı buldun." : "Yanlış satır. Hata yeşil işaretli satırda."}</div><div class="text-xs leading-relaxed t-secondary">${escapeHtml(b.why)}</div><div class="text-[11px] font-mono uppercase tracking-wider t-muted">Düzeltilmiş hali</div><div class="bug-fix">${b.fix.map((l) => `<div class="bug-line t-primary is-bug" style="cursor:default"><code>${escapeHtml(l)}</code></div>`).join("")}</div></div>` : `<div class="text-xs t-muted px-1">Hatalı olduğunu düşündüğün satıra dokun.</div>`;
            body.innerHTML = `<div class="space-y-3"><div class="liquid-glass rounded-2xl p-5 space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><span class="px-2 py-0.5 rounded-md accent-soft font-mono text-[10px] font-bold">${escapeHtml(studyWeekLabel(wid))}</span><span class="text-xs font-mono t-muted">Soru ${studyUi.bugIdx + 1}/${deck.length} • Çözülen ${solved}/${deck.length}</span></div><div><div class="text-lg font-bold t-primary">${escapeHtml(b.title)}</div><div class="text-sm t-secondary mt-1">Amaç: ${escapeHtml(b.goal)}</div></div></div><div class="bug-code liquid-glass rounded-2xl p-3">${lines}</div>${result}<div class="flex flex-wrap gap-2"><button type="button" data-st-bugnav="-1" class="liquid-glass px-4 py-2 rounded-xl text-xs font-semibold t-secondary cursor-pointer">← Önceki</button><button type="button" data-st-bugnav="1" class="liquid-glass px-4 py-2 rounded-xl text-xs font-semibold t-secondary cursor-pointer">Sonraki →</button>${res ? `<button type="button" data-st-bugreset class="liquid-glass accent-soft px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">Tekrar dene</button>` : ""}</div></div>`;
        }
        function studyBugLine(n) {
            const deck = bugDeck(); const d = deck[studyUi.bugIdx]; if (!d) return;
            const st = studyLoad(); const key = d.wid + ":" + d.b.id; if (st.bug[key]) return;
            st.bug[key] = { r: d.b.bug.includes(n) ? "ok" : "wrong", l: n }; studySave(st); renderStudy();
        }

        // ---- Flashcard ----
        function renderFlash(body) {
            const sig = studyActiveIds().join(",");
            if (!studyUi.fcDeck || studyUi.fcSig !== sig) {
                studyUi.fcSig = sig; studyUi.fcIdx = 0; studyUi.fcDeck = [];
                studyActiveIds().forEach((wid) => (FLASHCARDS[wid] || []).forEach(([q, a]) => studyUi.fcDeck.push({ wid, q, a })));
            }
            const deck = studyUi.fcDeck;
            if (!deck.length) { body.innerHTML = stNone("Seçili haftalar için henüz flashcard yok."); return; }
            const c = deck[studyUi.fcIdx];
            const btn = "liquid-glass px-4 py-2 rounded-xl text-xs font-semibold t-secondary cursor-pointer";
            body.innerHTML = `<div class="space-y-4"><div class="flex items-center justify-between text-xs font-mono t-muted"><span>Kart ${studyUi.fcIdx + 1} / ${deck.length}</span><span>${escapeHtml(studyWeekLabel(c.wid))}</span></div><div id="fc-card" class="fl-deck" data-st-flip tabindex="0" role="button" aria-label="Kartı çevir"><div class="fc-face fc-front liquid-glass"><span class="fc-tag">Soru</span><div class="fc-text t-primary">${escapeHtml(c.q)}</div><span class="fc-tag">Çevirmek için dokun</span></div><div class="fc-face fc-back liquid-glass"><span class="fc-tag">Cevap</span><div class="fc-text">${escapeHtml(c.a)}</div></div></div><div class="flex flex-wrap items-center justify-center gap-2"><button type="button" data-st-fcnav="-1" class="${btn}">← Önceki</button><button type="button" data-st-flip class="${btn}">Çevir</button><button type="button" data-st-fcnav="1" class="${btn}">Sonraki →</button><button type="button" data-st-shuffle class="${btn}">Karıştır</button></div><div class="text-center text-[11px] t-muted">Klavye: ← → kartlar, Boşluk çevirir</div></div>`;
        }
        function studyFlip() {
            const c = stEl("fc-card"); if (!c || c.classList.contains("fc-out")) return;
            c.classList.add("fc-out");
            setTimeout(() => { c.classList.toggle("flipped"); c.classList.remove("fc-out"); c.classList.add("fc-in"); setTimeout(() => c.classList.remove("fc-in"), 180); }, 160);
        }
        (() => { const m = stEl("nav-dd-menu"); if (m && m.parentElement !== document.body) document.body.appendChild(m); })();
        window.addEventListener("resize", () => closeStudyMenus());
        window.addEventListener("scroll", () => { const m = stEl("nav-dd-menu"); if (m && m.classList.contains("open")) closeStudyMenus(); }, { passive: true });

        document.addEventListener("click", (e) => {
            const t = e.target; if (!t.closest) return;
            if (t.closest("#nav-dd-btn")) {
                const dd = stEl("nav-dd-study"), menu = stEl("nav-dd-menu"), btn = stEl("nav-dd-btn");
                const open = !menu.classList.contains("open"); closeStudyMenus();
                if (open) { const r = btn.getBoundingClientRect(); menu.style.top = Math.round(r.bottom + 10) + "px"; menu.style.left = Math.max(8, Math.min(Math.round(r.left), window.innerWidth - 246)) + "px"; menu.classList.add("open"); dd.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
                return;
            }
            if (t.closest("#mobile-tab-study")) { stEl("mobile-study-menu").classList.toggle("hidden"); return; }
            const go = t.closest("[data-study]");
            if (go) { const m = go.dataset.study; closeStudyMenus(); if (m === "quiz") switchPageView("home", "quiz-section"); else openStudy(m); return; }
            closeStudyMenus();
            if (t.closest("[data-st-home]")) { switchPageView("home"); return; }
            if (t.closest("[data-st-unlock]")) { openLicenseModal(true); return; }
            const tab = t.closest("[data-st-tab]"); if (tab) { studyUi.mode = tab.dataset.stTab; renderStudy(); return; }
            const wk = t.closest("[data-st-week]");
            if (wk) { const id = wk.dataset.stWeek; if (id === "__all") studyUi.sel.clear(); else if (studyUi.sel.has(id)) studyUi.sel.delete(id); else studyUi.sel.add(id); studyUi.bugIdx = 0; renderStudy(); return; }
            const opt = t.closest("[data-st-opt]"); if (opt) { studyPickOpt(opt); return; }
            const bo = t.closest("[data-st-bugopen]");
            if (bo) { const [wid, id] = bo.dataset.stBugopen.split("|"); const i = bugDeck().findIndex((d) => d.wid === wid && d.b.id === id); studyUi.bugIdx = Math.max(0, i); studyUi.mode = "bug"; renderStudy(); return; }
            const ln = t.closest("[data-st-line]"); if (ln) { studyBugLine(+ln.dataset.stLine); return; }
            const bn = t.closest("[data-st-bugnav]"); if (bn) { const n = bugDeck().length || 1; studyUi.bugIdx = (studyUi.bugIdx + +bn.dataset.stBugnav + n) % n; renderStudy(); return; }
            if (t.closest("[data-st-bugreset]")) { const d = bugDeck()[studyUi.bugIdx]; if (d) { const st = studyLoad(); delete st.bug[d.wid + ":" + d.b.id]; studySave(st); renderStudy(); } return; }
            const fn = t.closest("[data-st-fcnav]"); if (fn) { const n = (studyUi.fcDeck || []).length || 1; studyUi.fcIdx = (studyUi.fcIdx + +fn.dataset.stFcnav + n) % n; renderStudy(); return; }
            if (t.closest("[data-st-shuffle]")) { const a = studyUi.fcDeck || []; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } studyUi.fcIdx = 0; renderStudy(); return; }
            if (t.closest("[data-st-flip]")) { studyFlip(); return; }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeStudyMenus();
            const v = stEl("study-page-view");
            if (!v || v.classList.contains("hidden") || studyUi.mode !== "flash" || !state.authorized) return;
            if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = (studyUi.fcDeck || []).length || 1; studyUi.fcIdx = (studyUi.fcIdx + (e.key === "ArrowRight" ? 1 : -1) + n) % n; renderStudy(); }
            else if (e.key === " " && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); studyFlip(); }
        });

        function formatTurkishExamDate(dateObj) {
            const months = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
            const days = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
            const hh = String(dateObj.getHours()).padStart(2, "0");
            const mm = String(dateObj.getMinutes()).padStart(2, "0");
            return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()} ${days[dateObj.getDay()]} • ${hh}:${mm}`;
        }

        function analyzeExam(exam, nowMs) {
            const targetDate = new Date(exam.dateISO);
            const diffMs = targetDate.getTime() - nowMs;
            const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

            if (diffMs <= 0) {
                return { status: "past", diffMs: 0, targetDate, daysLeft: 0, ceilDays: 0, hours: 0, mins: 0, secs: 0 };
            }

            const daysLeft = Math.floor(diffMs / 86400000);
            const ceilDays = Math.ceil(diffMs / 86400000);
            const hours = Math.floor((diffMs % 86400000) / 3600000);
            const mins = Math.floor((diffMs % 3600000) / 60000);
            const secs = Math.floor((diffMs % 60000) / 1000);
            const status = diffMs <= THREE_DAYS_MS ? "urgent" : "upcoming";

            return { status, diffMs, targetDate, daysLeft, ceilDays, hours, mins, secs };
        }

        // Sınav verisi yalnızca bulut güncellemesinde değişir. Her sayaç
        // tikinde kartların DOM düğümlerini ve kurulu etkileşimlerini koru.
        let examDataCache = null;
        let homeExamRenderKey = null;
        let examListRenderKey = null;
        let examCardTimers = [];

        function getExamData() {
            if (examDataCache?.source === EXAM_SCHEDULE) return examDataCache;
            const sorted = EXAM_SCHEDULE.map(exam => ({
                exam,
                time: new Date(exam.dateISO).getTime(),
                key: JSON.stringify([exam.id, exam.code, exam.course, exam.instructor,
                    exam.examType, exam.dateISO, exam.room, exam.isPrimary, exam.isStandard])
            })).sort((a, b) => a.time - b.time);
            return examDataCache = {
                source: EXAM_SCHEDULE,
                sorted,
                primaryStandard: sorted.filter(e => e.exam.isPrimary && e.exam.isStandard),
                primaryAll: sorted.filter(e => e.exam.isPrimary)
            };
        }

        function setExamText(node, value) {
            const text = String(value);
            if (node && node.textContent !== text) node.textContent = text;
        }

        function updateExamUrgentDots(nowMs) {
            const urgent = getExamData().sorted.some(e => {
                const remaining = e.time - nowMs;
                return remaining > 0 && remaining <= 3 * 86400000;
            });
            document.getElementById("nav-exams-urgent-dot").classList.toggle("hidden", !urgent);
            document.getElementById("mobile-exams-urgent-dot").classList.toggle("hidden", !urgent);
        }

        function renderHomeExamCountdown(nowMs = Date.now()) {
            const { primaryStandard, primaryAll, sorted } = getExamData();

            const target = primaryStandard.find(e => e.time > nowMs) ||
                primaryAll.find(e => e.time > nowMs) ||
                primaryStandard[primaryStandard.length - 1] ||
                sorted.find(e => e.exam === EXAM_SCHEDULE[0]);
            if (!target) {
                homeExamRenderKey = null;
                return;
            }

            const targetExam = target.exam;
            const info = analyzeExam(targetExam, nowMs);
            const card = document.getElementById("home-exam-countdown-card");
            const statusPill = document.getElementById("home-exam-status-pill");
            const typePill = document.getElementById("home-exam-type-pill");
            const titleEl = document.getElementById("home-exam-title");
            const metaEl = document.getElementById("home-exam-meta");
            const timerGrid = document.getElementById("home-exam-timer-grid");

            const homeKey = JSON.stringify([target.key, info.status]);
            if (homeKey !== homeExamRenderKey) {
                homeExamRenderKey = homeKey;
                titleEl.textContent = `${targetExam.course} (${targetExam.code})`;
                typePill.textContent = targetExam.examType === "Yarıyıl Sonu" ? "Yarıyıl Sonu (Final)" : targetExam.examType;
                metaEl.innerHTML = `
                    <span class="inline-flex items-center gap-1.5">
                        <svg class="w-3.5 h-3.5 accent-text" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
                        ${formatTurkishExamDate(info.targetDate)}
                    </span>
                    <span class="inline-flex items-center gap-1.5">
                        <svg class="w-3.5 h-3.5 accent-text" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
                        ${escapeHtml(targetExam.room)}
                    </span>
                    <span class="inline-flex items-center gap-1.5">
                        <svg class="w-3.5 h-3.5 accent-text" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                        ${escapeHtml(targetExam.instructor)}
                    </span>
                `;

                card.classList.remove("exam-urgent-card");

                if (info.status === "past") {
                    statusPill.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-emerald-500/15 border border-emerald-400/35 text-emerald-300";
                    statusPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Sınav Yapıldı`;
                    timerGrid.innerHTML = `
                        <div class="col-span-4 px-5 py-3 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 font-mono text-xs sm:text-sm font-semibold text-center">
                            Bu sınav tamamlandı
                        </div>
                    `;
                } else {
                    if (info.status === "urgent") {
                        card.classList.add("exam-urgent-card");
                        statusPill.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-rose-500/20 border border-rose-400/50 text-rose-200";
                        statusPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span> Son 3 Gün — Kritik Süreç!`;
                    } else {
                        statusPill.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider accent-soft";
                        statusPill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full accent-bg animate-pulse"></span> Sınava Kalan Zaman`;
                    }

                    if (!document.getElementById("cd-days")) {
                        timerGrid.innerHTML = `
                            <div class="home-exam-time-unit px-3 py-2.5 rounded-2xl bg-black/25 border border-white/10 text-center min-w-[62px]"><div id="cd-days" class="font-mono text-xl sm:text-2xl font-extrabold accent-text">--</div><div class="text-[10px] uppercase tracking-wider t-muted mt-0.5">Gün</div></div>
                            <div class="home-exam-time-unit px-3 py-2.5 rounded-2xl bg-black/25 border border-white/10 text-center min-w-[62px]"><div id="cd-hours" class="font-mono text-xl sm:text-2xl font-extrabold t-primary">--</div><div class="text-[10px] uppercase tracking-wider t-muted mt-0.5">Saat</div></div>
                            <div class="home-exam-time-unit px-3 py-2.5 rounded-2xl bg-black/25 border border-white/10 text-center min-w-[62px]"><div id="cd-mins" class="font-mono text-xl sm:text-2xl font-extrabold t-primary">--</div><div class="text-[10px] uppercase tracking-wider t-muted mt-0.5">Dakika</div></div>
                            <div class="home-exam-time-unit px-3 py-2.5 rounded-2xl bg-black/25 border border-white/10 text-center min-w-[62px]"><div id="cd-secs" class="font-mono text-xl sm:text-2xl font-extrabold t-secondary">--</div><div class="text-[10px] uppercase tracking-wider t-muted mt-0.5">Saniye</div></div>
                        `;
                    }

                }
            }

            if (info.status !== "past") {
                setExamText(document.getElementById("cd-days"), String(info.daysLeft).padStart(2, "0"));
                setExamText(document.getElementById("cd-hours"), String(info.hours).padStart(2, "0"));
                setExamText(document.getElementById("cd-mins"), String(info.mins).padStart(2, "0"));
                setExamText(document.getElementById("cd-secs"), String(info.secs).padStart(2, "0"));
            }
        }

        function examCountdownLabel(info) {
            const pad = n => String(n).padStart(2, "0");
            return info.status === "urgent"
                ? `${info.daysLeft}g ${pad(info.hours)}s ${pad(info.mins)}dk ${pad(info.secs)}sn`
                : `${info.daysLeft} Gün ${info.hours} Saat`;
        }

        function examBadgeLabel(info) {
            return info.status === "urgent"
                ? (info.daysLeft === 0 ? "BUGÜN!" : info.daysLeft === 1 ? "YARIN • SON 1 GÜN" : `SON ${info.ceilDays} GÜN!`)
                : `${info.ceilDays} Gün Kaldı`;
        }

        function updateExamCardTimers(filtered) {
            filtered.forEach((exam, index) => {
                if (exam.info.status === "past") return;
                const controls = examCardTimers[index];
                if (!controls) return;
                setExamText(controls.badge, examBadgeLabel(exam.info));
                setExamText(controls.countdown, examCountdownLabel(exam.info));
            });
        }

        function renderExamSchedulePage(nowMs = Date.now()) {
            const analyzedAll = getExamData().sorted
                .map(e => ({ ...e.exam, key: e.key, info: analyzeExam(e.exam, nowMs) }));

            const byType = currentExamTypeFilter === "all"
                ? analyzedAll
                : analyzedAll.filter(e => e.examType === currentExamTypeFilter);

            const urgentCount = byType.filter(e => e.info.status === "urgent").length;
            const upcomingCount = byType.filter(e => e.info.status === "upcoming" || e.info.status === "urgent").length;
            const pastCount = byType.filter(e => e.info.status === "past").length;

            updateExamUrgentDots(nowMs);
            setExamText(document.getElementById("exam-stat-total"), byType.length);
            setExamText(document.getElementById("exam-stat-urgent"), urgentCount);
            setExamText(document.getElementById("exam-stat-upcoming"), upcomingCount);
            setExamText(document.getElementById("exam-stat-past"), pastCount);

            const listEl = document.getElementById("exam-schedule-list");
            const filtered = byType.filter(e => {
                if (currentExamFilter === "all") return true;
                if (currentExamFilter === "urgent") return e.info.status === "urgent";
                if (currentExamFilter === "upcoming") return e.info.status === "upcoming" || e.info.status === "urgent";
                if (currentExamFilter === "past") return e.info.status === "past";
                return true;
            });

            const loading = filtered.length === 0 && state.authorized && contentLoading &&
                !licenseVerified && EXAM_SCHEDULE.length === 0;
            const listKey = JSON.stringify([currentExamTypeFilter, currentExamFilter,
                loading ? "loading" : "ready", filtered.map(exam => [exam.key, exam.info.status])]);
            if (listKey === examListRenderKey) {
                updateExamCardTimers(filtered);
                return;
            }
            examListRenderKey = listKey;
            examCardTimers = [];

            if (filtered.length === 0) {
                if (loading) {
                    listEl.innerHTML = buildContentLoadingCardHtml("Sınav takvimi yükleniyor...", "Güncel sınav tarihleri hazırlanıyor.", "sm:col-span-2 liquid-glass rounded-3xl p-8 sm:p-10");
                    return;
                }
                listEl.innerHTML = `
                    <div class="sm:col-span-2 liquid-glass rounded-3xl p-8 text-center text-sm t-muted">
                        Bu filtrede görüntülenecek sınav bulunmuyor.
                    </div>
                `;
                return;
            }

            listEl.innerHTML = filtered.map(exam => {
                const { status, targetDate } = exam.info;
                let cardCls = "liquid-glass spotlight-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4";
                let badgeHtml = "";
                let countdownHtml = "";

                if (status === "past") {
                    cardCls += " opacity-65";
                    badgeHtml = `<span class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-mono font-semibold">Yapıldı ✓</span>`;
                    countdownHtml = `<div class="text-xs font-mono text-emerald-400/90">Sınav tarihi tamamlandı</div>`;
                } else if (status === "urgent") {
                    cardCls += " exam-urgent-card";
                    badgeHtml = `<span class="px-3 py-1 rounded-full bg-rose-500/25 border border-rose-400/60 text-rose-200 text-xs font-mono font-bold flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span><span data-exam-badge>${examBadgeLabel(exam.info)}</span></span>`;
                    countdownHtml = `
                        <div class="p-3 rounded-2xl bg-rose-950/40 border border-rose-400/30 flex items-center justify-between text-xs font-mono">
                            <span class="text-rose-200">Kalan Süre</span>
                            <span class="text-rose-300 font-bold text-sm" data-exam-countdown>${examCountdownLabel(exam.info)}</span>
                        </div>
                    `;
                } else {
                    badgeHtml = `<span class="px-3 py-1 rounded-full accent-soft text-xs font-mono font-semibold" data-exam-badge>${examBadgeLabel(exam.info)}</span>`;
                    countdownHtml = `
                        <div class="p-3 rounded-2xl bg-black/20 border border-white/10 flex items-center justify-between text-xs font-mono">
                            <span class="t-muted">Kalan Süre</span>
                            <span class="accent-text font-semibold" data-exam-countdown>${examCountdownLabel(exam.info)}</span>
                        </div>
                    `;
                }

                const examTypeLabel = exam.examType === "Yarıyıl Sonu" ? "Yarıyıl Sonu (Final)" : exam.examType;

                return `
                    <article class="${cardCls}">
                        <div class="space-y-3">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="flex items-center gap-1.5">
                                    <span class="text-[11px] font-mono px-2.5 py-0.5 rounded-lg bg-white/8 border border-white/12 t-primary font-semibold">${escapeHtml(exam.code)}</span>
                                    <span class="text-[11px] font-mono px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 t-secondary">${escapeHtml(examTypeLabel)}</span>
                                </div>
                                ${badgeHtml}
                            </div>
                            <div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <h3 class="text-base sm:text-lg font-bold t-primary">${escapeHtml(exam.course)}</h3>
                                    ${exam.isPrimary ? `<span class="text-[10px] font-mono px-2 py-0.5 rounded-md accent-soft uppercase">C# Ana Ders</span>` : ""}
                                </div>
                                <div class="mt-2 space-y-1 text-xs t-secondary">
                                    <div>📅 ${formatTurkishExamDate(targetDate)}</div>
                                    <div>📍 ${escapeHtml(exam.room)}</div>
                                    <div>👤 ${escapeHtml(exam.instructor)}</div>
                                </div>
                            </div>
                        </div>
                        ${countdownHtml}
                    </article>
                `;
            }).join("");

            // DOM referansları sadece kartlar yeniden oluşturulduğunda toplanır.
            examCardTimers = Array.from(listEl.children, card => ({
                badge: card.querySelector("[data-exam-badge]"),
                countdown: card.querySelector("[data-exam-countdown]")
            }));
            attachCardSpotlights();
        }

        function tickVisibleExamTimers() {
            if (document.hidden) return;
            const nowMs = Date.now();
            if (currentPageView === "exams") renderExamSchedulePage(nowMs);
            else {
                updateExamUrgentDots(nowMs);
                if (currentPageView === "home") renderHomeExamCountdown(nowMs);
            }
        }

        function startExamVisualTimers() {
            let timer = null;
            const syncVisibility = () => {
                if (document.hidden) {
                    if (timer !== null) clearInterval(timer);
                    timer = null;
                } else if (timer === null) {
                    tickVisibleExamTimers();
                    timer = setInterval(tickVisibleExamTimers, 1000);
                }
            };
            document.addEventListener("visibilitychange", syncVisibility);
            syncVisibility();
        }

        let SCREEN_ANNOUNCEMENTS = [];
        let screenAnnouncementQueue = [];
        const SCREEN_ANNOUNCEMENT_SEEN_KEY = "ktu_screen_announcement_seen_v1";

        function getSeenScreenAnnouncements() {
            try { return JSON.parse(localStorage.getItem(SCREEN_ANNOUNCEMENT_SEEN_KEY) || "[]"); }
            catch (e) { return []; }
        }

        function showNextScreenAnnouncement() {
            const layer = A("screen-announcement-layer");
            if (!layer || !state.authorized || document.body.classList.contains("content-locked")) return;
            const seen = getSeenScreenAnnouncements();
            screenAnnouncementQueue = SCREEN_ANNOUNCEMENTS
                .filter(x => x && x.active !== false && x.id && !seen.includes(x.id))
                .sort((a,b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
            const item = screenAnnouncementQueue[0];
            if (!item) return;
            A("screen-announcement-icon").textContent = item.icon || "🚀";
            A("screen-announcement-badge").textContent = item.badge || "BÜYÜK GÜNCELLEME";
            A("screen-announcement-version").textContent = item.version ? `• ${item.version}` : "";
            A("screen-announcement-title").textContent = personalizeText(item.title || "Yeni güncelleme yayında!");
            A("screen-announcement-message").textContent = personalizeText(item.message || "Sitemizde yeni özellikler seni bekliyor.");
            const card = A("screen-announcement-card");
            const themes = {
                blue: "border-white/20 bg-neutral-900",
                purple: "border-violet-300/30 bg-[#17132b]",
                green: "border-emerald-300/25 bg-[#10231f]",
                amber: "border-amber-300/25 bg-[#292013]"
            };
            card.className = "relative w-full max-w-[min(92vw,440px)] aspect-square max-h-[88vh] overflow-y-auto rounded-[2rem] border text-slate-100 shadow-[0_30px_100px_rgba(0,0,0,.6)] p-6 sm:p-8 flex flex-col justify-between animate-fade-up " + (themes[item.theme] || themes.blue);
            const action = A("screen-announcement-action");
            if (item.actionUrl) {
                action.href = item.actionUrl;
                action.textContent = item.actionLabel || "Yenilikleri keşfet";
                action.classList.remove("hidden");
            } else {
                action.removeAttribute("href");
                action.classList.add("hidden");
            }
            layer.classList.remove("hidden");
            layer.classList.add("flex");
            document.body.classList.add("overflow-hidden");
        }

        function dismissScreenAnnouncement() {
            const layer = A("screen-announcement-layer");
            const item = screenAnnouncementQueue[0];
            if (item) {
                const seen = getSeenScreenAnnouncements();
                if (!seen.includes(item.id)) seen.push(item.id);
                try { localStorage.setItem(SCREEN_ANNOUNCEMENT_SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
            }
            layer?.classList.add("hidden");
            layer?.classList.remove("flex");
            document.body.classList.remove("overflow-hidden");
            screenAnnouncementQueue = [];
        }

        function renderAdminScreenAnnouncements() {
            const el = A("admin-screen-announcement-list");
            if (!el) return;
            const rows = SCREEN_ANNOUNCEMENTS.filter(x => x.cloud);
            el.innerHTML = rows.length ? rows.map(x => `
                <div class="flex items-start justify-between gap-3 rounded-xl bg-black/30 p-3 text-xs">
                  <div class="min-w-0"><div class="font-semibold text-white">${escapeHtml(x.icon || "🚀")} ${escapeHtml(x.title || "")}</div><div class="text-slate-400">${escapeHtml(x.version || "Sürüm belirtilmedi")} • ${x.active === false ? "Pasif" : "Yayında"}</div></div>
                  <button data-act="screen-announcement-del" data-id="${escapeHtml(x.id)}" class="${BT}bg-rose-500/20 text-rose-300 shrink-0">Sil</button>
                </div>`).join("") : `<p class="text-xs text-slate-400">Henüz ekran duyurusu yayınlanmadı.</p>`;
        }

        function renderNotifications() {
            const unread = SITE_NOTIFICATIONS.filter(n => !state.readNotifications.includes(n.id));
            const btn = document.getElementById("notif-btn");
            const btnLabel = document.getElementById("notif-btn-label");
            const btnDot = document.getElementById("notif-btn-dot");
            const listEl = document.getElementById("notif-list");
            const subStatus = document.getElementById("notif-sub-status");
            const markAllBtn = document.getElementById("mark-all-read-btn");

            if (unread.length > 0) {
                const latest = unread[0];
                btn.classList.add("notif-btn-unread");
                btn.classList.remove("bg-white/5", "t-secondary");
                btnLabel.textContent = latest.badgeTitle;
                btnLabel.classList.remove("hidden");
                btnDot.classList.remove("hidden");
                subStatus.textContent = `${unread.length} yeni bildirim okunmayı bekliyor`;
                markAllBtn.classList.remove("hidden");
            } else {
                btn.classList.remove("notif-btn-unread");
                btn.classList.add("bg-white/5", "t-secondary");
                btnLabel.classList.add("hidden");
                btnDot.classList.add("hidden");
                subStatus.textContent = SITE_NOTIFICATIONS.length > 0 ? "Tüm güncellemeler okundu" : "Henüz yeni bildirim yok";
                markAllBtn.classList.add("hidden");
            }

            if (SITE_NOTIFICATIONS.length === 0) {
                listEl.innerHTML = `<div class="py-8 px-4 text-center text-xs t-muted">Henüz yayınlanmış bir bildirim bulunmuyor.</div>`;
                return;
            }

            listEl.innerHTML = SITE_NOTIFICATIONS.map(n => {
                const isUnread = !state.readNotifications.includes(n.id);
                return `
                    <div data-notif-id="${n.id}" class="notif-item p-4 rounded-2xl border transition cursor-pointer ${
                        isUnread
                            ? "bg-white/10 border-white/25 hover:bg-white/15"
                            : "bg-white/5 border-white/10 opacity-80 hover:opacity-100"
                    }">
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <div class="flex items-center gap-2">
                                <span class="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md ${
                                    isUnread ? "accent-soft" : "bg-white/10 t-muted"
                                }">${escapeHtml(n.category)}</span>
                                ${isUnread ? `<span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-400/35">YENİ</span>` : ""}
                            </div>
                            <span class="text-[11px] font-mono t-muted">${escapeHtml(n.date)}</span>
                        </div>
                         <h4 class="text-xs sm:text-sm font-bold t-primary mb-2">${escapeHtml(personalizeText(n.title))}</h4>
                        <ul class="space-y-1 text-xs t-secondary list-disc list-inside leading-relaxed">
                            ${n.items.map(item => `<li>${escapeHtml(personalizeText(item))}</li>`).join("")}
                        </ul>
                    </div>
                `;
            }).join("");

            listEl.querySelectorAll(".notif-item").forEach(el => {
                el.addEventListener("click", () => {
                    const id = el.dataset.notifId;
                    if (!state.readNotifications.includes(id)) {
                        state.readNotifications.push(id);
                        saveState();
                        renderNotifications();
                    }
                });
            });
        }

        // ---------------------------------------------------------------------
        // 14. İMLEÇ TAKİBİ, SPOTLIGHT VE HAFİF 3D EĞİM EFEKTLERİ
        // ---------------------------------------------------------------------
        function attachCardSpotlights() {
            const isTouch = window.matchMedia("(pointer: coarse)").matches;
            if (isTouch) return;

            document.querySelectorAll(".spotlight-card").forEach(card => {
                if (card.dataset.fxBound === "1") return;
                card.dataset.fxBound = "1";

                card.addEventListener("mousemove", (e) => {
                    if (!fxActive()) return;
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    card.style.setProperty("--mx", `${x}px`);
                    card.style.setProperty("--my", `${y}px`);

                    const rx = ((y / rect.height) - 0.5) * -2.2;
                    const ry = ((x / rect.width) - 0.5) * 2.2;
                    card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
                });

                card.addEventListener("mouseleave", () => {
                    card.style.transform = "";
                });
            });
        }

        function initCursorAndMagnetic() {
            const isTouch = window.matchMedia("(pointer: coarse)").matches;
            if (isTouch) return;

            const glow = document.getElementById("cursor-glow");
            const ring = document.getElementById("cursor-ring");
            const core = document.getElementById("cursor-core");
            const trail = document.getElementById("cursor-trail");
            if (!glow || !ring || !core || !trail) return;
            const trailDots = Array.from(trail.querySelectorAll(".cursor-trail-dot")).map((el) => ({ el, x: -500, y: -500 }));
            let mx = -500, my = -500;
            let gx = -500, gy = -500;
            let rx = -100, ry = -100;

            window.addEventListener("mousemove", (e) => {
                mx = e.clientX;
                my = e.clientY;
            }, { passive: true });

            document.addEventListener("mouseover", (e) => {
                const target = e.target instanceof Element ? e.target : null;
                const interactive = target && target.closest("button, a, input, textarea, select, [role='button']");
                ring.classList.toggle("hovering", !!interactive);
                core.classList.toggle("hovering", !!interactive);
            });

            function loop() {
                if (fxActive()) {
                    gx += (mx - gx) * 0.12;
                    gy += (my - gy) * 0.12;
                    rx += (mx - rx) * 0.28;
                    ry += (my - ry) * 0.28;
                    glow.style.transform = `translate3d(${gx - (glow.offsetWidth / 2)}px, ${gy - (glow.offsetHeight / 2)}px, 0)`;
                    const ringSize = ring.classList.contains("hovering") ? 42 : (state.cursorStyle === "focus" ? 34 : 26);
                    ring.style.transform = `translate3d(${rx - (ringSize / 2)}px, ${ry - (ringSize / 2)}px, 0)`;
                    core.style.transform = `translate3d(${mx - (core.offsetWidth / 2)}px, ${my - (core.offsetHeight / 2)}px, 0)`;

                    let followX = mx, followY = my;
                    trailDots.forEach((point, index) => {
                        const easing = 0.24 - (index * 0.045);
                        point.x += (followX - point.x) * easing;
                        point.y += (followY - point.y) * easing;
                        const dotHalf = [6.5, 4.5, 3][index] || 3;
                        point.el.style.transform = `translate3d(${point.x - dotHalf}px, ${point.y - dotHalf}px, 0)`;
                        followX = point.x;
                        followY = point.y;
                    });
                }
                requestAnimationFrame(loop);
            }
            requestAnimationFrame(loop);

            document.addEventListener("mousemove", (e) => {
                if (!fxActive()) return;
                const target = e.target instanceof Element ? e.target : null;
                const btn = target && target.closest(".magnetic-btn");
                if (!btn) return;
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });

            document.addEventListener("mouseout", (e) => {
                const target = e.target instanceof Element ? e.target : null;
                const btn = target && target.closest(".magnetic-btn");
                if (btn) btn.style.transform = "";
            });
        }

        // ---------------------------------------------------------------------
        // 14.4 TEMA PAKETLERİ + HAFTA YAYINLAMA
        // ---------------------------------------------------------------------
        // ---------------------------------------------------------------------
        // 14.35 MOBİL ARAYÜZ UYARI PENCERESİ & KISITLAMA KORUMALARI
        // ---------------------------------------------------------------------
        let mobileGuardSecondaryHandler = null;
        function closeMobileGuardModal() {
            const m = document.getElementById("mobile-guard-modal");
            if (!m) return;
            m.classList.add("hidden");
            m.classList.remove("flex");
            mobileGuardSecondaryHandler = null;
        }

        function openMobileGuardModal({
            icon = "📱",
            badge = "Mobil Arayüz Uyarısı",
            title = "Mobil Arayüz Bilgisi",
            desc = "",
            items = [],
            primaryText = "Anladım",
            secondaryText = "",
            onSecondary = null
        } = {}) {
            const m = document.getElementById("mobile-guard-modal");
            if (!m) return;
            document.getElementById("mobile-guard-icon").textContent = icon;
            document.getElementById("mobile-guard-badge").textContent = badge;
            document.getElementById("mobile-guard-title").textContent = title;
            document.getElementById("mobile-guard-desc").textContent = desc;
            document.getElementById("mobile-guard-list").innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
            document.getElementById("mobile-guard-primary-btn").textContent = primaryText;
            const secBtn = document.getElementById("mobile-guard-secondary-btn");
            if (secondaryText && typeof onSecondary === "function") {
                secBtn.textContent = secondaryText;
                secBtn.classList.remove("hidden");
                mobileGuardSecondaryHandler = onSecondary;
            } else {
                secBtn.classList.add("hidden");
                mobileGuardSecondaryHandler = null;
            }
            m.classList.remove("hidden");
            m.classList.add("flex");
        }

        function showDesktopMobileLockedModal() {
            openMobileGuardModal({
                icon: "🖥️",
                badge: "Masaüstü Koruması · Kilitli",
                title: "Mobil Arayüz Sadece Mobil Cihazlar İçindir",
                desc: "Sisteme masaüstü tarayıcıdan giriş yaptığın algılandı. Mobil Arayüz yalnızca telefon ekranları ve dokunmatik kullanım için optimize edildiğinden masaüstünde açılması engellenmiştir. Masaüstünde açılırsa oluşacak sorunlar:",
                items: [
                    "Masaüstü geniş ekran düzeni, yan konu panelleri ve çok sütunlu yerleşim dar telefon sütununa sıkışır.",
                    "LiquidGlass temasındaki gerçek zamanlı WebGL2 sıvı cam kırılma mercekleri devre dışı kalır.",
                    "Fare imleci ışık takibi, kart 3D eğim efektleri ve yüzen araç düğmeleri (Notlarım, Pomodoro adası) gizlenir.",
                    "Üst masaüstü gezinme düzeni yerine dokunmatik ekranlara özel sabit alt sekme çubuğu yerleşir.",
                    "Masaüstünde daha sade/hızlı bir görünüm istiyorsan Ayarlar menüsündeki 'Sade Mod' seçeneğini kullanabilirsin."
                ],
                primaryText: "Anladım, Masaüstünde Kal"
            });
        }

        function showMobileRestrictionsModal(reasonTitle = "Mobil Arayüz Aktif · Kısıtlanan Özellikler", reasonDesc = "Telefonunda en yüksek hız, sıfır takılma ve düşük pil tüketimi sağlamak için bazı masaüstü odaklı ağır özellikler Mobil Arayüz açıkken kısıtlanmıştır:") {
            openMobileGuardModal({
                icon: "⚡",
                badge: "Mobil Performans & Pil Koruması",
                title: reasonTitle,
                desc: reasonDesc,
                items: [
                    "WebGL2 cam kırılma gölgelendiricileri (shader) ve çok katmanlı arka plan bulanıklığı (backdrop-blur) telefon GPU'sunu yormamak için sadeleştirildi.",
                    "Özel fare imleci efektleri ve 3D kart eğimi dokunmatik ekranlarda gereksiz olduğundan kapatıldı.",
                    "Geniş Ekran Modu ve yüksek çözünürlüklü özel duvarkağıdı temaları mobil ekran ve bellek sınırları nedeniyle kısıtlandı.",
                    "Ders kartları tek ekranda hızlı gezinme için dokunarak açılıp daraltılabilen kompakt akordeon yapısına alındı."
                ],
                primaryText: "Mobil Arayüzde Devam Et",
                secondaryText: detectMobileDevice() && state.mobileUiMode ? "Mobil Arayüzü Kapat" : "",
                onSecondary: detectMobileDevice() && state.mobileUiMode ? () => {
                    state.mobileUiPref = "off";
                    state.mobileUiMode = false;
                    state.mobileRecommendDismissed = false;
                    saveState();
                    applySettings();
                    renderLessons();
                    showToast("Mobil Arayüz kapatıldı. İstediğin an Ayarlar'dan tekrar açabilirsin.", true);
                } : null
            });
        }

        function normalizeLiquidAccent(value) {
            return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value).toLowerCase() : "#3291ff";
        }
        const ktuLogoAccentCache = new Map();
        function recolorKtuLogoElements(accent) {
            const color = /^#[0-9a-f]{6}$/i.test(String(accent || "")) ? String(accent).toLowerCase() : "#3291ff";
            const brandLogo = document.querySelector("#brand-home-link img");
            const jellykitLogo = document.getElementById("jk-side-logo");
            if (brandLogo && jellykitLogo && !jellykitLogo.dataset.ktuLogoOriginal) {
                const original = brandLogo.dataset.ktuLogoOriginal || brandLogo.getAttribute("src");
                if (original) {
                    jellykitLogo.dataset.ktuLogoOriginal = original;
                    jellykitLogo.src = original;
                }
            }
            document.querySelectorAll("#brand-home-link img, .footer-ktu-logo, #lg-foot-logo, #jk-side-logo").forEach((img) => {
                if (!img) return;
                img.dataset.ktuAccent = color;
                const isDefaultLiquidAccent = String(document.documentElement.dataset.pack || "") === "liquid" && color === "#3291ff";
                if (!img.dataset.ktuLogoLoadBound) {
                    img.dataset.ktuLogoLoadBound = "true";
                    img.addEventListener("load", () => recolorKtuLogoElements(img.dataset.ktuAccent || color));
                }
                let original = img.dataset.ktuLogoOriginal;
                if (!original) {
                    original = img.getAttribute("src");
                    if (!original && img.id === "lg-foot-logo") {
                        const footerLogo = document.querySelector(".footer-ktu-logo");
                        original = footerLogo?.dataset.ktuLogoOriginal || footerLogo?.getAttribute("src") || "";
                    }
                    if (original) img.dataset.ktuLogoOriginal = original;
                }
                if (isDefaultLiquidAccent) {
                    if (original && img.getAttribute("src") !== original) img.src = original;
                    img.classList.remove("ktu-accent-recolored");
                    img.classList.add("ktu-accent-original");
                    return;
                }
                img.classList.remove("ktu-accent-original");
                if (!original || !img.complete) return;

                const cacheKey = `${original.length}:${original.slice(0, 32)}:${color}`;
                const cached = ktuLogoAccentCache.get(cacheKey);
                if (cached) {
                    if (img.src !== cached) img.src = cached;
                    img.classList.add("ktu-accent-recolored");
                    return;
                }

                const source = new Image();
                source.onload = () => {
                    const canvas = document.createElement("canvas");
                    canvas.width = source.naturalWidth;
                    canvas.height = source.naturalHeight;
                    const ctx = canvas.getContext("2d");
                    if (!ctx) return;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(source, 0, 0);
                    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const rgb = hexToRgbString(color).split(",").map((n) => Number(n.trim()));
                    for (let i = 0; i < pixels.data.length; i += 4) {
                        if (pixels.data[i + 3] > 0) {
                            pixels.data[i] = rgb[0];
                            pixels.data[i + 1] = rgb[1];
                            pixels.data[i + 2] = rgb[2];
                        }
                    }
                    ctx.putImageData(pixels, 0, 0);
                    const recolored = canvas.toDataURL("image/png");
                    ktuLogoAccentCache.set(cacheKey, recolored);
                    if (img.dataset.ktuAccent === color) {
                        img.src = recolored;
                        img.classList.add("ktu-accent-recolored");
                    }
                };
                source.src = original;
            });
        }
        function hexToRgbString(hex) {
            const value = normalizeLiquidAccent(hex).slice(1);
            return `${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)}`;
        }
        function mixHex(hex, target, amount) {
            const a = normalizeLiquidAccent(hex).slice(1);
            const b = normalizeLiquidAccent(target).slice(1);
            const channel = (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - amount) + parseInt(b.slice(i, i + 2), 16) * amount);
            return `#${[0, 2, 4].map((i) => channel(i).toString(16).padStart(2, "0")).join("")}`;
        }
        function animateLiquidColorBurst(origin, accent) {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const color = normalizeLiquidAccent(accent);
            const rect = origin?.getBoundingClientRect?.();
            const x = rect?.width ? rect.left + rect.width / 2 : innerWidth / 2;
            const y = rect?.height ? rect.top + rect.height / 2 : innerHeight / 2;
            const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            const burst = document.createElement("div");
            burst.className = "lg18-color-burst";
            burst.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(${hexToRgbString(color)},.76), rgba(${hexToRgbString(color)},.34) 28%, transparent 72%)`;
            burst.style.clipPath = `circle(0px at ${x}px ${y}px)`;
            document.body.appendChild(burst);
            if (typeof burst.animate !== "function") {
                burst.remove();
                return;
            }
            const animation = burst.animate([
                { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0 },
                { clipPath: `circle(${Math.min(far * .22, 180)}px at ${x}px ${y}px)`, opacity: .85, offset: .18 },
                { clipPath: `circle(${far}px at ${x}px ${y}px)`, opacity: .42, offset: .68 },
                { clipPath: `circle(${far}px at ${x}px ${y}px)`, opacity: 0 }
            ], { duration: 850, easing: "cubic-bezier(.16,1,.3,1)" });
            animation.onfinish = () => burst.remove();
        }

        const PACKS = {
            classic:  { light: false, accent: { main: "#38bdf8", rgb: "56, 189, 248",  sec: "#818cf8" } },
            terminal: { light: false, accent: { main: "#22c55e", rgb: "34, 197, 94",   sec: "#a3e635" } },
            sunset:   { light: false, accent: { main: "#fb923c", rgb: "251, 146, 60",  sec: "#f43f5e" } },
            ocean:    { light: false, accent: { main: "#2dd4bf", rgb: "45, 212, 191",  sec: "#38bdf8" } },
            forest:   { light: false, accent: { main: "#84cc16", rgb: "132, 204, 22",  sec: "#34d399" } },
            paper:    { light: true,  accent: { main: "#b45309", rgb: "180, 83, 9",    sec: "#92400e" } },
            sakura:   { light: true,  accent: { main: "#ec4899", rgb: "236, 72, 153",  sec: "#c084fc" } },
            jellykit: { light: false, accent: { main: "#e6c566", rgb: "230, 197, 102", sec: "#86d1ae" } },
            liquid:   { light: false, accent: { main: "#3291ff", rgb: "50, 145, 255",  sec: "#7cb0ff" } },
            custom:   { light: false, accent: { main: "#38bdf8", rgb: "56, 189, 248",  sec: "#818cf8" } },
        };
        function renderPackBg(pack) {
            let el = document.getElementById("pack-bg");
            if (!el) { el = document.createElement("div"); el.id = "pack-bg"; el.setAttribute("aria-hidden", "true"); document.body.prepend(el); }
            if (el.dataset.pack !== pack) { el.dataset.pack = pack; el.innerHTML = ""; }
            document.querySelectorAll("[data-pack-btn]").forEach((b) => {
                const pId = b.dataset.packBtn;
                const on = pId === pack;
                const isFeatured = pId === "jellykit" || pId === "liquid";
                b.classList.toggle("ring-2", on && !isFeatured);
                b.classList.toggle("ring-white", on && !isFeatured);
                b.classList.toggle("ring-pink-400", false);
                b.classList.toggle("jellykit-active", on && pId === "jellykit");
                b.classList.toggle("lg-active", on && pId === "liquid");
                b.setAttribute("aria-pressed", String(on));
            });
        }

        // ---------------------------------------------------------------------
        // WEB UI 15: ÖZEL TEMALAR (duvarkağıdı / hazır fon / otomatik vurgu)
        // Tema bilgileri state içinde, görseller IndexedDB'de saklanır.
        // ---------------------------------------------------------------------
        const CT_MAX = 12;
        const CT_PRESETS = {
            aurora:    { n: "Aurora",     light: false, accent: "#5eead4", css: "radial-gradient(ellipse at 18% 8%,#1c7a94 0%,transparent 55%),radial-gradient(ellipse at 88% 85%,#6d28d9 0%,transparent 55%),#08111f" },
            gunbatimi: { n: "Gün Batımı", light: false, accent: "#fb923c", css: "linear-gradient(160deg,#1e1b4b 0%,#7c2d5b 50%,#f97316 100%)" },
            okyanus:   { n: "Okyanus",    light: false, accent: "#22d3ee", css: "linear-gradient(180deg,#0e7490,#0c4a6e 55%,#082f49)" },
            orman:     { n: "Orman",      light: false, accent: "#4ade80", css: "radial-gradient(ellipse at 75% 0%,#166534,#052e16 70%)" },
            gece:      { n: "Gece",       light: false, accent: "#818cf8", css: "radial-gradient(circle at 30% 20%,#312e81,#0f172a 70%)" },
            grafit:    { n: "Grafit",     light: false, accent: "#e4e4e7", css: "linear-gradient(135deg,#18181b,#3f3f46)" },
            pembe:     { n: "Pembe Sis",  light: true,  accent: "#db2777", css: "linear-gradient(160deg,#fbcfe8,#fde2e4 50%,#e9d5ff)" },
            krem:      { n: "Krem",       light: true,  accent: "#b45309", css: "radial-gradient(circle at 20% 0%,#fef3c7,#e7d9bd 70%)" }
        };
        let previewCustom = null, ctDraft = null, ctDraftBlob = null, ctImgUrls = {};
        const CT_HEX = /^#[0-9a-f]{6}$/i;

        function getCustomTheme(id) { return (state.customThemes || []).find((t) => t.id === (id || state.customThemeId)) || null; }
        function ctHexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
        function ctHex(rgb) { return "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
        function ctRgbToHsl(r, g, b) {
            r /= 255; g /= 255; b /= 255;
            const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
            let h = 0, sa = 0;
            if (mx !== mn) {
                const d = mx - mn;
                sa = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
                h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
                h *= 60;
            }
            return [h, sa, l];
        }
        function ctHslToRgb(h, sa, l) {
            h = ((h % 360) + 360) % 360;
            const c = (1 - Math.abs(2 * l - 1)) * sa, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
            const t = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
            return t.map((v) => (v + m) * 255);
        }
        function ctAutoColor(t) { const c = t.kind === "wallpaper" ? t.imgColor : (CT_PRESETS[t.preset] || CT_PRESETS.aurora).accent; return CT_HEX.test(c || "") ? c : "#cbd5e1"; }
        function ctAutoLight(t) { return t.kind === "wallpaper" ? !!t.imgLight : !!(CT_PRESETS[t.preset] || CT_PRESETS.aurora).light; }
        // Otomatik vurgu: görseldeki en canlı renk; okunabilirlik için açık/koyu moda göre parlaklığı ayarlanır.
        function ctAccent(t) {
            let rgb = ctHexToRgb(t.auto ? ctAutoColor(t) : (CT_HEX.test(t.color || "") ? t.color : "#38bdf8"));
            if (t.auto) {
                const [h, sa, l] = ctRgbToHsl(...rgb);
                rgb = (sa > .12 && ctAutoColor(t) !== "#cbd5e1")
                    ? ctHslToRgb(h, Math.max(sa, .55), t.light ? Math.min(Math.max(l, .3), .42) : Math.min(Math.max(l, .58), .72))
                    : (t.light ? [51, 65, 85] : [203, 213, 225]);
            }
            rgb = rgb.map(Math.round);
            const [h2, s2, l2] = ctRgbToHsl(...rgb);
            return { main: ctHex(rgb), rgb: rgb.join(", "), sec: ctHex(ctHslToRgb(h2 + 40, Math.max(s2, .4), l2)) };
        }
        function ctExtract(src) {
            const n = 64, c = document.createElement("canvas");
            c.width = c.height = n;
            const cx = c.getContext("2d", { willReadFrequently: true });
            cx.drawImage(src, 0, 0, n, n);
            const d = cx.getImageData(0, 0, n, n).data, bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]);
            let lum = 0, tot = 0;
            for (let i = 0; i < d.length; i += 4) {
                const [h, sa, l] = ctRgbToHsl(d[i], d[i + 1], d[i + 2]);
                lum += l;
                if (sa < .22 || l < .14 || l > .9) continue;
                const w = sa * (1 - Math.abs(2 * l - 1)), b = bins[Math.floor(h / 15) % 24];
                b[0] += w; b[1] += d[i] * w; b[2] += d[i + 1] * w; b[3] += d[i + 2] * w; tot += w;
            }
            const top = bins.reduce((a, b) => (b[0] > a[0] ? b : a));
            return { color: top[0] > 0 && tot > 8 ? ctHex([top[1] / top[0], top[2] / top[0], top[3] / top[0]]) : "#cbd5e1", light: lum / (d.length / 4) > .62 };
        }
        async function ctProcessFile(file) {
            if (!file || !/^image\//.test(file.type)) throw new Error("Lütfen bir görsel dosyası seç.");
            if (file.size > 30 * 1024 * 1024) throw new Error("Dosya çok büyük (en fazla 30 MB).");
            const url = URL.createObjectURL(file);
            try {
                const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Görsel okunamadı.")); i.src = url; });
                const k = Math.min(1, 1920 / Math.max(img.naturalWidth, img.naturalHeight));
                const c = document.createElement("canvas");
                c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
                c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
                const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", .86));
                if (!blob) throw new Error("Görsel işlenemedi.");
                return { blob, ...ctExtract(c) };
            } finally { URL.revokeObjectURL(url); }
        }
        function ctIdb(op, key, val) {
            return new Promise((res, rej) => {
                const o = indexedDB.open("ktu_custom_themes_v1", 1);
                o.onupgradeneeded = () => o.result.createObjectStore("img");
                o.onerror = () => rej(o.error);
                o.onsuccess = () => {
                    const db = o.result, tx = db.transaction("img", op === "get" ? "readonly" : "readwrite"), st = tx.objectStore("img");
                    const rq = op === "get" ? st.get(key) : op === "put" ? st.put(val, key) : st.delete(key);
                    tx.oncomplete = () => { db.close(); res(rq.result); };
                    tx.onerror = () => { db.close(); rej(tx.error); };
                };
            });
        }
        function ctBgCss(t) {
            if (t.kind === "wallpaper") { const u = t._url || ctImgUrls[t.id]; return u ? `url('${u}')` : "none"; }
            return (CT_PRESETS[t.preset] || CT_PRESETS.aurora).css;
        }
        function paintCustomBg(t) {
            const el = document.getElementById("pack-bg");
            if (!el || !t) return;
            let img = el.querySelector(".ct-img"), dim = el.querySelector(".ct-dim");
            if (!img) { el.innerHTML = '<i class="ct-img"></i><i class="ct-dim"></i>'; img = el.querySelector(".ct-img"); dim = el.querySelector(".ct-dim"); }
            img.style.backgroundImage = ctBgCss(t);
            img.style.filter = t.blur ? `blur(${t.blur}px)` : "";
            dim.style.background = `rgba(${t.light ? "255,255,255" : "0,0,0"},${(t.dim || 0) / 100})`;
        }
        function markActiveCustom() {
            document.querySelectorAll("[data-ct-card]").forEach((c) => c.classList.toggle("ct-active", state.pack === "custom" && c.dataset.ctCard === state.customThemeId));
            const b = document.getElementById("ct-new-btn");
            if (b) b.disabled = state.customThemes.length >= CT_MAX;
        }
        function renderCustomThemeList() {
            const box = document.getElementById("ct-list");
            if (!box) return;
            box.innerHTML = state.customThemes.length ? state.customThemes.map((t) => `<div class="ct-card" data-ct-card="${t.id}"><button type="button" class="ct-thumb" data-ct-apply="${t.id}" style="background-image:${ctBgCss(t)}" aria-label="${escapeHtml(t.name)} temasını uygula"><span class="ct-dot" style="background:${ctAccent(t).main}"></span></button><div class="ct-meta"><span class="ct-name">${escapeHtml(t.name)}</span><span class="ct-actions"><button type="button" data-ct-edit="${t.id}" title="Düzenle" aria-label="Düzenle">✎</button><button type="button" data-ct-del="${t.id}" title="Sil" aria-label="Sil">✕</button></span></div></div>`).join("")
                : '<p class="text-[11px] t-muted col-span-2">Henüz tema yok. “Yeni Tema” ile ilk temanı oluştur.</p>';
            markActiveCustom();
        }
        function ctAutoMode() { if (!ctDraft._modeSet) ctDraft.light = ctAutoLight(ctDraft); }
        function ctSync() {
            const d = ctDraft, $ = (id) => document.getElementById(id);
            $("ct-tab-upload").classList.toggle("ct-on", d.kind === "wallpaper");
            $("ct-tab-preset").classList.toggle("ct-on", d.kind === "preset");
            $("ct-pane-upload").classList.toggle("hidden", d.kind !== "wallpaper");
            $("ct-pane-preset").classList.toggle("hidden", d.kind !== "preset");
            document.querySelectorAll("[data-ct-preset]").forEach((b) => b.classList.toggle("ct-on", d.kind === "preset" && b.dataset.ctPreset === d.preset));
            const css = d.kind === "wallpaper" ? ctBgCss(d) : "none", up = $("ct-upload-preview");
            up.style.backgroundImage = css; up.classList.toggle("ct-empty", css === "none");
            $("ct-auto-chip").style.background = ctAccent({ ...d, auto: true }).main;
            $("ct-color").value = CT_HEX.test(d.color) ? d.color : "#38bdf8";
            $("ct-accent-auto").checked = d.auto; $("ct-accent-custom").checked = !d.auto;
            document.querySelectorAll("[data-ct-sw]").forEach((b) => b.classList.toggle("ct-on", !d.auto && b.dataset.ctSw.toLowerCase() === d.color.toLowerCase()));
            $("ct-mode-dark").classList.toggle("ct-on", !d.light); $("ct-mode-light").classList.toggle("ct-on", !!d.light);
            $("ct-dim-l").textContent = d.dim + "%";
            $("ct-blur-l").textContent = d.blur + "px";
            previewCustom = { ...d };
            applySettings();
            liquidRangeControls["ct-dim"]?.update({ value: d.dim, color: liquidControlColor() });
            liquidRangeControls["ct-blur"]?.update({ value: d.blur, color: liquidControlColor() });
        }
        function openThemeEditor(id) {
            if (state.mobileUiMode) {
                showMobileRestrictionsModal(
                    "Özel Duvarkağıdı Temaları Mobil Arayüzde Kısıtlı",
                    "Yüksek çözünürlüklü özel duvarkağıdı ve çok katmanlı bulanıklık temaları, mobil tarayıcılarda bellek tüketimini ve kaydırma gecikmesini önlemek amacıyla Mobil Arayüz açıkken devre dışıdır."
                );
                return;
            }
            const ex = id ? getCustomTheme(id) : null;
            if (!ex && state.customThemes.length >= CT_MAX) { showToast(`En fazla ${CT_MAX} tema oluşturabilirsin.`, true); return; }
            ctDraft = ex ? { ...ex, _modeSet: 1 } : { id: "ct" + Date.now().toString(36), name: "Yeni Tema " + (state.customThemes.length + 1), kind: "preset", preset: "aurora", imgColor: "", imgLight: false, auto: true, color: "#38bdf8", light: false, dim: 35, blur: 0 };
            ctDraftBlob = null;
            document.getElementById("ct-title").textContent = ex ? "Temayı Düzenle" : "Tema Oluştur";
            document.getElementById("ct-name").value = ctDraft.name;
            const m = document.getElementById("ct-modal"); m.classList.remove("hidden"); m.classList.add("flex");
            ctSync();
        }
        function ctHideModal() {
            const m = document.getElementById("ct-modal"); m.classList.add("hidden"); m.classList.remove("flex");
            previewCustom = null; ctDraft = null; ctDraftBlob = null;
            applySettings();
        }
        function openThemeCreator() { openThemeEditor(); }
        function closeThemeEditor() { if (ctDraft && ctDraft._url) URL.revokeObjectURL(ctDraft._url); ctHideModal(); }
        async function saveCustomTheme() {
            const d = ctDraft; if (!d) return;
            d.name = (document.getElementById("ct-name").value.trim() || "Adsız Tema").slice(0, 28);
            if (d.kind === "wallpaper" && !ctDraftBlob && !ctImgUrls[d.id]) { showToast("Önce bir duvarkağıdı yükle ya da hazır bir fon seç.", true); return; }
            try {
                if (d.kind === "wallpaper" && ctDraftBlob) {
                    await ctIdb("put", d.id, ctDraftBlob);
                    if (ctImgUrls[d.id]) URL.revokeObjectURL(ctImgUrls[d.id]);
                    ctImgUrls[d.id] = d._url; d._url = null;
                } else if (d.kind === "preset" && ctImgUrls[d.id]) {
                    await ctIdb("del", d.id); URL.revokeObjectURL(ctImgUrls[d.id]); delete ctImgUrls[d.id];
                }
            } catch (e) { showToast("Duvarkağıdı bu tarayıcıda kaydedilemedi (gizli sekme olabilir).", true); return; }
            const clean = { id: d.id, name: d.name, kind: d.kind, preset: d.preset, imgColor: d.imgColor, imgLight: d.imgLight, auto: d.auto, color: d.color, light: d.light, dim: d.dim, blur: d.blur };
            const i = state.customThemes.findIndex((t) => t.id === d.id);
            if (i >= 0) state.customThemes[i] = clean; else state.customThemes.push(clean);
            state.pack = "custom"; state.customThemeId = clean.id; state.theme = clean.light ? "light" : "dark";
            saveState();
            ctDraft = null;
            ctHideModal();
            renderCustomThemeList();
            showToast(`“${clean.name}” teması kaydedildi ve uygulandı.`);
        }
        function deleteCustomTheme(id) {
            const t = getCustomTheme(id); if (!t) return;
            state.customThemes = state.customThemes.filter((x) => x.id !== id);
            if (ctImgUrls[id]) { URL.revokeObjectURL(ctImgUrls[id]); delete ctImgUrls[id]; }
            ctIdb("del", id).catch(() => {});
            if (state.customThemeId === id) { state.customThemeId = ""; if (state.pack === "custom") state.pack = "liquid"; }
            saveState(); applySettings(); renderCustomThemeList();
            showToast(`“${t.name}” teması silindi.`);
        }
        function initCustomThemes() {
            const $ = (id) => document.getElementById(id);
            if (!$("ct-modal")) return;
            $("ct-presets").innerHTML = Object.entries(CT_PRESETS).map(([k, p]) => `<button type="button" data-ct-preset="${k}" class="ct-pre" style="background:${p.css}" aria-label="${p.n}">${p.n}</button>`).join("");
            $("ct-palette").innerHTML = Object.values(ACCENT_THEMES).map((a) => `<button type="button" data-ct-sw="${a.main}" class="ct-sw" style="background:${a.main}" aria-label="Vurgu rengi ${a.main}"></button>`).join("");
            renderCustomThemeList();
            (async () => {
                for (const t of state.customThemes) {
                    if (t.kind !== "wallpaper") continue;
                    try { const b = await ctIdb("get", t.id); if (b) ctImgUrls[t.id] = URL.createObjectURL(b); } catch (e) {}
                }
                renderCustomThemeList(); applySettings();
            })();
            $("ct-new-btn").addEventListener("click", () => openThemeEditor());
            $("ct-list").addEventListener("click", (e) => {
                const ap = e.target.closest("[data-ct-apply]"), ed = e.target.closest("[data-ct-edit]"), dl = e.target.closest("[data-ct-del]");
                if (ap) {
                    if (state.mobileUiMode) {
                        showMobileRestrictionsModal(
                            "Özel Duvarkağıdı Teması Mobil Arayüzde Kısıtlı",
                            "Mobil Arayüz açıkken tam ekran özel duvarkağıtları pil ve akıcılık koruması için uygulanmaz."
                        );
                        return;
                    }
                    const t = getCustomTheme(ap.dataset.ctApply); if (!t) return;
                    state.pack = "custom"; state.customThemeId = t.id; state.theme = t.light ? "light" : "dark";
                    saveState(); applySettings(); showToast(`“${t.name}” teması uygulandı.`);
                } else if (ed) openThemeEditor(ed.dataset.ctEdit);
                else if (dl) {
                    if (dl.dataset.arm !== "1") { dl.dataset.arm = "1"; dl.textContent = "Sil?"; setTimeout(() => { dl.dataset.arm = ""; dl.textContent = "✕"; }, 3000); return; }
                    deleteCustomTheme(dl.dataset.ctDel);
                }
            });
            const handleFile = async (f) => {
                try {
                    const r = await ctProcessFile(f);
                    if (ctDraft._url) URL.revokeObjectURL(ctDraft._url);
                    ctDraftBlob = r.blob; ctDraft._url = URL.createObjectURL(r.blob);
                    ctDraft.kind = "wallpaper"; ctDraft.imgColor = r.color; ctDraft.imgLight = r.light;
                    ctAutoMode(); ctSync();
                } catch (err) { showToast(err.message || "Görsel yüklenemedi.", true); }
            };
            $("ct-file").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) handleFile(f); });
            const drop = $("ct-drop");
            drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("ct-over"); });
            drop.addEventListener("dragleave", () => drop.classList.remove("ct-over"));
            drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("ct-over"); const f = e.dataTransfer.files[0]; if (f) handleFile(f); });
            $("ct-modal").addEventListener("click", (e) => {
                const t = e.target, pre = t.closest("[data-ct-preset]"), sw = t.closest("[data-ct-sw]");
                if (t === $("ct-modal") || t.closest("[data-ct-close]")) { closeThemeEditor(); return; }
                if (!ctDraft) return;
                if (pre) { ctDraft.kind = "preset"; ctDraft.preset = pre.dataset.ctPreset; ctAutoMode(); ctSync(); }
                else if (sw) { ctDraft.auto = false; ctDraft.color = sw.dataset.ctSw; ctSync(); }
                else if (t.closest("#ct-tab-upload")) { ctDraft.kind = "wallpaper"; ctAutoMode(); ctSync(); }
                else if (t.closest("#ct-tab-preset")) { ctDraft.kind = "preset"; ctAutoMode(); ctSync(); }
                else if (t.closest("#ct-mode-dark")) { ctDraft.light = false; ctDraft._modeSet = 1; ctSync(); }
                else if (t.closest("#ct-mode-light")) { ctDraft.light = true; ctDraft._modeSet = 1; ctSync(); }
                else if (t.closest("#ct-save")) saveCustomTheme();
            });
            ["ct-accent-auto", "ct-accent-custom"].forEach((id) => $(id).addEventListener("change", () => { if (ctDraft) { ctDraft.auto = $("ct-accent-auto").checked; ctSync(); } }));
            $("ct-color").addEventListener("input", (e) => { if (ctDraft) { ctDraft.auto = false; ctDraft.color = e.target.value; ctSync(); } });
            document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ctDraft) closeThemeEditor(); });
        }

        // Hafta yönetimi: yayın durumu Firestore'dan gelir; dersler weekId ile eşleşir
        let ALL_WEEKS = [
            { id: "w1-2", label: "1. ve 2. Hafta", published: true },
            { id: "w3", label: "3. Hafta", published: false },
            { id: "w4", label: "4. Hafta", published: false },
            { id: "w5", label: "5. Hafta", published: true }
        ];
        function syncPublishedWeeks() {
            PUBLISHED_WEEKS = demoMode
                ? [{
                    id: DEMO_WEEK_ID,
                    label: ALL_WEEKS.find((week) => week.id === DEMO_WEEK_ID)?.label || "1. ve 2. Hafta"
                }]
                : ALL_WEEKS.filter((week) => week.published);
        }
        let CLOUD_LESSONS = [];

        function getLessons(userName) {
            const safeName = (userName || "Kerem").replace(/[<>"]/g, "");
            const pub = new Set(PUBLISHED_WEEKS.map((w) => w.id));
            const base = getAllLessons(userName);
            if (demoMode) {
                return base.filter((lesson) =>
                    (!lesson.weekId || lesson.weekId === DEMO_WEEK_ID) && lesson.extra !== true
                ).slice(0, 1);
            }
            const custom = CLOUD_LESSONS.map((cl, idx) => {
                const orderNum = String(base.length + idx + 1).padStart(2, "0");
                return {
                    id: cl.id || ("cloud-lesson-" + idx),
                    cloudDocId: cl.cloudDocId || cl.id,
                    weekId: cl.weekId || "w1-2",
                    order: cl.order || orderNum,
                    tag: cl.tag || "Yeni Ders Notu",
                    title: (cl.title || "Başlıksız Ders").replace(/\{isim\}/gi, safeName),
                    summary: (cl.summary || "").replace(/\{isim\}/gi, safeName),
                    code: (cl.code || "").replace(/\{isim\}/gi, safeName),
                    output: (cl.output || "").replace(/\{isim\}/gi, safeName),
                    notes: Array.isArray(cl.notes) ? cl.notes : [],
                    isCloud: true
                };
            });
            return [...base, ...custom].filter((l) => !l.weekId || pub.has(l.weekId));
        }
        // ---------------------------------------------------------------------
        // Hafta sekmeleri: seçili haftanın dersleri gösterilir, diğer haftalar gizlenir
        // ---------------------------------------------------------------------
        const ACTIVE_WEEK_KEY = "ktu_active_week_v1";
        const LAST_LESSON_KEY = "ktu_last_lesson_v2";
        const PROG_SEL_KEY = "ktu_prog_sel_v1";
        const WEEK_HEADINGS = {
            "w1-2": "C# Temelleri, Operatörler ve Koşul Yapıları",
            "w3": "Döngüler: for, continue ve foreach",
            "w4": "İç İçe Döngüler, Random ve Diziler",
            "w5": "İki Boyutlu Diziler ve Sıralama"
        };
        let userPickedWeek = null;
        try { userPickedWeek = localStorage.getItem(ACTIVE_WEEK_KEY); } catch (e) {}
        let progSel = {};
        try { progSel = JSON.parse(localStorage.getItem(PROG_SEL_KEY) || "{}") || {}; } catch (e) { progSel = {}; }
        let programmaticScrollUntil = 0;
        let updateResumeHook = () => {};

        // Kullanıcı bir hafta seçtiyse o, seçmediyse yayınlanan en son hafta açılır.
        function getActiveWeekId() {
            if (demoMode) return DEMO_WEEK_ID;
            const ids = PUBLISHED_WEEKS.map((w) => w.id);
            if (userPickedWeek && ids.includes(userPickedWeek)) return userPickedWeek;
            return ids.length ? ids[ids.length - 1] : null;
        }

        // Her haftanın test cevapları ve pratik tamamlanma durumu birbirinden bağımsız tutulur.
        // Eski sürümdeki tekil quizAnswers/completedTasks verileri yalnızca 1. ve 2. haftaya taşınır.
        function getWeekProgress(weekId = getActiveWeekId()) {
            const key = weekId || "w1-2";
            if (!state.weeklyProgress || typeof state.weeklyProgress !== "object" || Array.isArray(state.weeklyProgress)) {
                state.weeklyProgress = {};
            }
            if (!state.weeklyProgress[key]) {
                const isLegacyWeek = key === "w1-2";
                state.weeklyProgress[key] = {
                    quizAnswers: isLegacyWeek ? { ...(state.quizAnswers || {}) } : {},
                    completedTasks: isLegacyWeek && Array.isArray(state.completedTasks) ? [...state.completedTasks] : []
                };
            }
            const progress = state.weeklyProgress[key];
            if (!progress.quizAnswers || typeof progress.quizAnswers !== "object" || Array.isArray(progress.quizAnswers)) progress.quizAnswers = {};
            if (!Array.isArray(progress.completedTasks)) progress.completedTasks = [];
            return progress;
        }

        function getQuizQuestions(weekId = getActiveWeekId()) {
            return WEEKLY_QUIZ_QUESTIONS[weekId] || [];
        }

        function getVisibleLessons() {
            const all = getLessons(state.userName);
            const wid = getActiveWeekId();
            return wid ? all.filter((l) => !l.weekId || l.weekId === wid) : all;
        }
        function setActiveWeek(id) {
            cancelWeekTransitions(false);
            if (demoMode && id !== DEMO_WEEK_ID) return;
            userPickedWeek = id;
            try { localStorage.setItem(ACTIVE_WEEK_KEY, id); } catch (e) {}
            getWeekProgress(id); // Eski hafta verisini koru; yeni hafta için boş kayıt oluştur.
            saveState();
            activePracticeIndex = 0;
            renderWeekTabs();
            renderLessons();
            renderPracticeTask(0);
            renderQuiz();
            updateProgressUI();
        }
        // Fade out the original content before replacing it, then softly fade in
        // the new week. Animate only nearby content, never the entire long page.
        function cancelWeekTransitions(commitPending = true) {
            const change = pendingWeekChange;
            pendingWeekChange = null;
            for (const animation of weekEnterAnimations) animation.cancel();
            weekEnterAnimations.clear();
            if (commitPending && change) change.commit(false);
        }
        function weekMotionEnabled() {
            return !state.simpleMode && !matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
        function weekTransitionTargets() {
            const header = document.getElementById("lessons-week-title")?.parentElement?.parentElement;
            const sidebar = document.getElementById("lg-side");
            const cards = Array.from(document.getElementById("lessons-container")?.children || []);
            const near = el => {
                if (!el || typeof el.animate !== "function") return false;
                const rect = el.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0 && rect.bottom > -120 && rect.top < innerHeight + 500;
            };
            // Include the first cards even when the upper week picker scrolls to them.
            const targets = [...new Set([header, sidebar, ...cards.slice(0, 2), ...cards.filter(near).slice(0, 3)])];
            return targets.filter(el => el && typeof el.animate === "function" && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0);
        }
        function animateWeekPhase(entering) {
            const animations = weekTransitionTargets().map(el => {
                if (el.parentElement?.id === "lessons-container") el.classList.add("week-transitioned");
                const animation = el.animate(
                    entering
                        ? [{ opacity: .05, transform: "translateY(9px)" }, { opacity: 1, transform: "translateY(0)" }]
                        : [{ opacity: 1, transform: "translateY(0)" }, { opacity: .05, transform: "translateY(-5px)" }],
                    entering
                        ? { duration: 580, easing: "cubic-bezier(.22,.75,.25,1)", fill: "both" }
                        : { duration: 210, easing: "cubic-bezier(.4,0,.65,1)", fill: "both" }
                );
                weekEnterAnimations.add(animation);
                const finished = animation.finished.then(() => {
                    if (entering) { weekEnterAnimations.delete(animation); animation.cancel(); }
                }, () => weekEnterAnimations.delete(animation));
                return finished;
            });
            return Promise.all(animations);
        }
        function onWeekTabClick(e) {
            const b = e.target.closest("[data-wk]");
            if (!b || b.disabled) return;
            const weekId = b.dataset.wk;
            const tabsId = b.closest("#week-tabs, #lesson-week-tabs")?.id;
            const restoreFocus = document.activeElement === b;
            if (pendingWeekChange?.id === weekId) return;
            const changed = weekId !== getActiveWeekId();
            cancelWeekTransitions(false);
            programmaticScrollUntil = Date.now() + 1800;
            if (changed) {
                const change = {
                    id: weekId,
                    commit(animate) {
                        pendingWeekChange = null;
                        setActiveWeek(weekId);
                        if (restoreFocus && tabsId && currentPageView === "home" &&
                            (document.activeElement === b || document.activeElement === document.body)) {
                            Array.from(document.getElementById(tabsId)?.querySelectorAll("[data-wk]") || [])
                                .find(tab => tab.dataset.wk === weekId)?.focus({ preventScroll: true });
                        }
                        if (animate && currentPageView === "home" && weekMotionEnabled()) animateWeekPhase(true);
                    }
                };
                if (weekMotionEnabled()) {
                    pendingWeekChange = change;
                    // The exit is held until the new DOM is ready; latest click wins.
                    animateWeekPhase(false).then(() => {
                        if (pendingWeekChange === change) change.commit(true);
                    });
                } else change.commit(false);
            }
            switchPageView("home", "lessons-section");
            playInterfaceSound("tap");
        }
        function renderLessonsHeader(count, extraCount = 0) {
            const wid = getActiveWeekId();
            const wk = ALL_WEEKS.find((x) => x.id === wid);
            const label = wk ? wk.label : "";
            const setText = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
            setText("lessons-week-label", label ? `Müfredat • ${label}` : "Müfredat");
            setText("lessons-week-title", WEEK_HEADINGS[wid] || (label ? `${label} Ders Notları` : "Ders Notları"));
            setText("lessons-week-count", `Toplam ${count} Modül${extraCount ? ` + ${extraCount} Ek Bilgi` : ""} • Sıralı Anlatım`);
        }
        // Bir derse git: gerekirse o dersin haftasına geçer, sonra kartı ekrana getirir.
        function goToLesson(lessonId, block = "start") {
            cancelWeekTransitions(false);
            const lesson = getLessons(state.userName).find((l) => l.id === lessonId);
            if (!lesson) return false;
            programmaticScrollUntil = Date.now() + 1400;
            mobileExpandedLessons.add(lessonId);
            try { localStorage.setItem(LAST_LESSON_KEY, JSON.stringify({ id: lessonId })); } catch (e) {}
            if (currentPageView !== "home") switchPageView("home");
            if (lesson.weekId && lesson.weekId !== getActiveWeekId()) {
                setActiveWeek(lesson.weekId);
            }
            setTimeout(() => {
                const card = [...document.querySelectorAll(".lesson-card")].find((el) => el.dataset.lessonId === lessonId);
                if (card) {
                    if (card.classList.contains("m-collapsed")) {
                        card.classList.remove("m-collapsed");
                        const chip = card.querySelector(".mobile-expand-chip");
                        if (chip) chip.textContent = "▾ Daralt";
                    }
                    card.scrollIntoView({ behavior: scrollMode(), block });
                }
            }, 90);
            return true;
        }

        // ---------------------------------------------------------------------
        // Bir dersin içindeki programlar (Program sekmeleri)
        // ---------------------------------------------------------------------
        function getProgSel(lesson) {
            const n = parseInt(progSel[lesson.id], 10);
            return Number.isFinite(n) ? Math.min(Math.max(n, 0), lesson.programs.length - 1) : 0;
        }
        function programPanelHtml(lesson, idx) {
            const p = lesson.programs[idx];
            const notesHtml = Array.isArray(p.notes) && p.notes.length ? `
                <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <div class="text-xs font-semibold uppercase tracking-wider t-muted">Bu Programda Dikkat Et</div>
                    <ul class="space-y-1.5 text-xs sm:text-sm t-secondary list-disc list-inside leading-relaxed">${p.notes.map((n) => `<li>${n}</li>`).join("")}</ul>
                </div>` : "";
            return `
                <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                    <div class="text-xs font-semibold uppercase tracking-wider t-muted">${escapeHtml(p.qLabel || ("Soru " + (idx + 1)))}</div>
                    <p class="text-sm t-primary leading-relaxed">${p.question}</p>
                </div>
                <div class="rounded-2xl overflow-hidden code-surface">
                    <div class="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
                            <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
                            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
                            <span class="ml-2 text-[11px] font-mono text-slate-400">${escapeHtml(p.fileName || ("Program" + (idx + 1) + ".cs"))}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" class="prog-copy-btn px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 transition cursor-pointer">Kopyala</button>
                            <button type="button" class="prog-dl-btn px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-slate-200 flex items-center gap-1.5 transition cursor-pointer" title=".cs dosyası olarak indir">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16" /></svg>İndir
                            </button>
                        </div>
                    </div>
                    <pre class="p-4 sm:p-5 overflow-x-auto text-xs sm:text-[13px] font-mono leading-6"><code>${highlightCSharp(p.code)}</code></pre>
                </div>
                <div class="rounded-2xl terminal-surface p-4 space-y-2">
                    <div class="flex items-center gap-2 text-[11px] font-mono accent-text uppercase tracking-wider">
                        <span>&gt;_</span>
                        <span>Konsol Çıktısı${p.sample ? " (örnek çalıştırma)" : ""}</span>
                    </div>
                    <pre class="text-xs font-mono leading-relaxed text-slate-300 whitespace-pre-wrap overflow-x-auto">${escapeHtml(p.output)}</pre>
                </div>
                ${notesHtml}`;
        }
        function buildProgramsHtml(lesson) {
            const sel = getProgSel(lesson);
            return `
                <div class="space-y-4" data-programs="${escapeHtml(lesson.id)}">
                    <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Programlar">
                        ${lesson.programs.map((p, i) => `<button type="button" role="tab" data-prog="${i}" aria-selected="${i === sel}" class="prog-tab${i === sel ? " prog-on" : ""}"><span class="prog-n">${String(i + 1).padStart(2, "0")}</span><span>${escapeHtml(p.label || ("Program " + (i + 1)))}</span></button>`).join("")}
                    </div>
                    <div class="space-y-4" data-prog-panel>${programPanelHtml(lesson, sel)}</div>
                </div>`;
        }
        function bindPrograms(card, lesson) {
            const host = card.querySelector("[data-programs]");
            if (!host) return;
            const panel = host.querySelector("[data-prog-panel]");
            const bindPanel = (idx) => {
                const p = lesson.programs[idx];
                const copyBtn = panel.querySelector(".prog-copy-btn");
                const dlBtn = panel.querySelector(".prog-dl-btn");
                if (copyBtn) copyBtn.addEventListener("click", () => copyTextSafe(p.code));
                if (dlBtn) dlBtn.addEventListener("click", () => downloadCode(p.code, `${lesson.fileBase || "program"}-${idx + 1}`, "cs"));
            };
            host.addEventListener("click", (e) => {
                const b = e.target.closest("[data-prog]");
                if (!b || !host.contains(b)) return;
                const idx = parseInt(b.dataset.prog, 10);
                progSel[lesson.id] = idx;
                try { localStorage.setItem(PROG_SEL_KEY, JSON.stringify(progSel)); } catch (err) {}
                host.querySelectorAll("[data-prog]").forEach((t) => {
                    const on = t === b;
                    t.classList.toggle("prog-on", on);
                    t.setAttribute("aria-selected", String(on));
                });
                panel.innerHTML = programPanelHtml(lesson, idx);
                bindPanel(idx);
                playInterfaceSound("tap");
            });
            bindPanel(getProgSel(lesson));
        }

        function renderWeekTabs() {
            const active = getActiveWeekId();
            const visibleWeeks = demoMode
                ? [{
                    id: DEMO_WEEK_ID,
                    label: ALL_WEEKS.find((week) => week.id === DEMO_WEEK_ID)?.label || "1. ve 2. Hafta",
                    published: true
                }]
                : ALL_WEEKS;
            const html = visibleWeeks.map((w) => w.published
                ? `<button type="button" data-wk="${escapeHtml(w.id)}" aria-pressed="${w.id === active}" class="px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition ${w.id === active ? "accent-btn" : "bg-white/5 hover:bg-white/10 t-secondary"}">${escapeHtml(w.label)}</button>`
                : `<button type="button" disabled class="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs t-muted cursor-not-allowed">${escapeHtml(w.label)} (Yakında)</button>`).join("");
            ["week-tabs", "lesson-week-tabs"].forEach((id) => {
                const el = document.getElementById(id);
                if (!el) return;
                el.innerHTML = html;
                el.onclick = onWeekTabClick;
                // Ders listesinin üstündeki ikinci sekme çubuğu yalnızca birden fazla hafta yayındaysa görünür.
                if (id === "lesson-week-tabs") {
                    const many = PUBLISHED_WEEKS.length > 1;
                    el.classList.toggle("hidden", !many);
                    el.classList.toggle("flex", many);
                }
            });
            const last = PUBLISHED_WEEKS[PUBLISHED_WEEKS.length - 1];
            const b = document.getElementById("hero-week-badge");
            if (b && last) b.textContent = `${last.label} Aktif • Ders İşlenen Haftalarda Güncellenir`;
        }
        function renderAdminWeeks() {
            const el = A("admin-weeks");
            if (!el) return;
            el.innerHTML = ALL_WEEKS.map((w) => `
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/30 text-xs">
                  <div><span class="font-semibold text-white">${escapeHtml(w.label)}</span> <code class="text-slate-500">${escapeHtml(w.id)}</code></div>
                  <div class="flex gap-2">
                    <button data-act="week-toggle" data-id="${escapeHtml(w.id)}" class="${BT}${w.published ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"}">${w.published ? "Yayından Kaldır" : "Yayınla"}</button>
                    <button data-act="week-del" data-id="${escapeHtml(w.id)}" class="${BT}bg-rose-500/20 text-rose-300">Sil</button>
                  </div>
                </div>`).join("");
        }

        // ---------------------------------------------------------------------
        // 14.5 CANLI BULUT SENKRONU + GİZLİ YÖNETİCİ PANELİ (adres sonuna #admin ekle)
        // ---------------------------------------------------------------------
        const KEYHASH_KEY = "ktu_csharp_notes_keyhash_v3";
        let licenseWatchTimer = null;
        let licenseWatchBusy = false;
        let licenseWatchGeneration = 0;
        let activeTempKeyLabel = "";
        let CURRENT_COURSES = OFFICIAL_COURSE_EXAMS;
        let adminOpen = false;
        let adminKeys = [];
        let adminRateLimits = [];
        let unsubAdminKeys = null;
        let unsubAdminRateLimits = null;
        let unsubAdminLessons = null;
        let unsubAdminTempKeys = null;
        let adminPresence = [];
        let unsubAdminPresence = null;
        let adminPresenceTimer = null;
        let adminPresenceErr = "";

        function clearCourseContent() {
            WEEKLY_QUIZ_QUESTIONS = {};
            FINAL_PREP_TASKS = [];
            FINAL_PREP_QUESTIONS = [];
            BUG_HUNT = {};
            FLASHCARDS = {};
            PRACTICE_TASKS = {};
            COURSE_LESSONS = [];
            CLOUD_LESSONS = [];
        }

        function updateExamSchedule() {
            CURRENT_COURSES = demoMode ? [] : cloudExamCourses || OFFICIAL_COURSE_EXAMS;
            EXAM_SCHEDULE = buildExamSchedule(CURRENT_COURSES);
            renderHomeExamCountdown();
            renderExamSchedulePage();
            if (adminOpen) renderAdminExams();
        }

        function applyCourseContent(content) {
            try {
                const datasets = content && content.datasets;
                const lessons = content && content.lessons;
                const customLessons = content && content.customLessons;
                const requiredDatasets = [
                    "OFFICIAL_COURSE_EXAMS",
                    "WEEKLY_QUIZ_QUESTIONS",
                    "FINAL_PREP_TASKS",
                    "FINAL_PREP_QUESTIONS",
                    "BUG_HUNT",
                    "FLASHCARDS",
                    "PRACTICE_TASKS"
                ];
                const missing = requiredDatasets.filter((name) =>
                    !datasets || !Object.prototype.hasOwnProperty.call(datasets, name)
                );
                const isRecord = (value) => value && typeof value === "object" && !Array.isArray(value);
                const invalidContent = missing.length || !Array.isArray(datasets.OFFICIAL_COURSE_EXAMS) ||
                    !isRecord(datasets.WEEKLY_QUIZ_QUESTIONS) || !Array.isArray(datasets.FINAL_PREP_TASKS) ||
                    !Array.isArray(datasets.FINAL_PREP_QUESTIONS) || !isRecord(datasets.BUG_HUNT) ||
                    !isRecord(datasets.FLASHCARDS) || !isRecord(datasets.PRACTICE_TASKS) ||
                    !Array.isArray(lessons) || !lessons.length ||
                    !Array.isArray(customLessons) || !customLessons.every(isRecord);
                if (invalidContent) {
                    throw new Error(`Eksik veya bozuk veriler: ${missing.join(", ") || "yanıt şeması"}`);
                }

                OFFICIAL_COURSE_EXAMS = datasets.OFFICIAL_COURSE_EXAMS;
                WEEKLY_QUIZ_QUESTIONS = datasets.WEEKLY_QUIZ_QUESTIONS;
                FINAL_PREP_TASKS = datasets.FINAL_PREP_TASKS;
                FINAL_PREP_QUESTIONS = datasets.FINAL_PREP_QUESTIONS;
                BUG_HUNT = datasets.BUG_HUNT;
                FLASHCARDS = datasets.FLASHCARDS;
                PRACTICE_TASKS = datasets.PRACTICE_TASKS;
                COURSE_LESSONS = lessons.slice().sort((a, b) =>
                    String(a.order || "").localeCompare(String(b.order || ""), undefined, { numeric: true }) ||
                    String(a.id).localeCompare(String(b.id))
                );
                CLOUD_LESSONS = customLessons;
                syncPublishedWeeks();
            } catch (error) {
                console.error("API ders içerikleri geçersiz:", error);
                showToast("Ders içerikleri eksik veya bozuk; içerik yüklenemedi.", true);
                return false;
            }

            try {
                updateExamSchedule();
                refreshAllViews();
                renderStudy();
            } catch (error) {
                console.error("API ders içerikleri alındı ancak arayüz güncellenemedi:", error);
                showToast("Ders içerikleri yüklendi ancak ekrana işlenemedi.", true);
                return false;
            }
            return true;
        }

        function updateLicenseStateFromApi(result) {
            stopInvite();
            demoMode = result.isDemo === true;
            state.demoMode = demoMode;
            state.googleLinked = result.isGoogleLinked === true;
            state.isTempLicense = result.isTemp === true;
            state.tempExpiresAt = result.isTemp ? Number(result.expiresAt) || 0 : 0;
            state.tempKeyHash = result.isTemp ? result.licenseHash : "";
            activeTempKeyLabel = result.isTemp ? String(result.codeLabel || "") : "";

            if (result.isTemp) {
                try {
                    localStorage.removeItem(KEYHASH_KEY);
                } catch (error) {
                    console.warn("Lisans önbelleği temizlenemedi:", error);
                }
                if (!state.usedTempKeyHashes.includes(result.licenseHash)) {
                    state.usedTempKeyHashes.push(result.licenseHash);
                }
            } else {
                try {
                    localStorage.setItem(KEYHASH_KEY, result.licenseHash);
                } catch (error) {
                    console.warn("Lisans özeti kaydedilemedi:", error);
                }
            }
        }

        function rejectStoredLicense(message, clearStoredLicense) {
            storedLicenseVerificationId++;
            stopLicenseWatch();
            licenseVerified = false;
            contentLoading = false;
            demoMode = false;
            state.demoMode = false;
            state.authorized = false;
            state.guestMode = true;
            state.isTempLicense = false;
            state.tempExpiresAt = 0;
            state.tempKeyHash = "";
            activeTempKeyLabel = "";
            clearCourseContent();
            if (clearStoredLicense) {
                state.googleLinked = false;
                try {
                    localStorage.removeItem(UNLOCK_STORAGE_KEY);
                    localStorage.removeItem(KEYHASH_KEY);
                } catch (error) {
                    console.warn("Lisans önbelleği temizlenemedi:", error);
                }
                saveState();
            }
            document.body.classList.add("content-locked");
            refreshAllViews();
            if (message) showToast(message, true);
        }

        function suspendForIpBan(message) {
            storedLicenseVerificationId++;
            stopLicenseWatch();
            licenseVerified = false;
            contentLoading = false;
            demoMode = false;
            state.demoMode = false;
            // Keep persisted license data so it can be restored after the IP ban expires.
            clearCourseContent();
            document.body.classList.add("content-locked");
            refreshAllViews();
            if (message) showToast(message, true);
        }

        async function restoreStoredLicense() {
            if (!state.authorized) {
                contentLoading = false;
                return;
            }
            const verificationId = ++storedLicenseVerificationId;
            contentLoading = true;
            let hash = "";
            try {
                hash = state.isTempLicense
                    ? state.tempKeyHash
                    : localStorage.getItem(KEYHASH_KEY) || "";
            } catch (error) {
                console.warn("Kaydedilmiş lisans bilgisi okunamadı:", error);
            }
            if (!hash) {
                contentLoading = false;
                rejectStoredLicense("Lisans doğrulanamadı. Erişim için lisans anahtarını yeniden doğrula.", true);
                return;
            }

            try {
                const result = await requestContentApi({
                    licenseHash: hash,
                    deviceId: getDeviceId()
                });
                if (verificationId !== storedLicenseVerificationId) return;
                contentLoading = false;
                if (!result.ok) {
                    if (result.status === 403) {
                        suspendForIpBan(result.message);
                    } else if (result.status === 429) {
                        rejectStoredLicense(result.message, false);
                    } else if (result.status === 401) {
                        rejectStoredLicense("Lisans doğrulanamadı. Erişim için lisans anahtarını yeniden doğrula.", true);
                    } else {
                        rejectStoredLicense("Lisans doğrulanamadı. İnternet bağlantını kontrol edip tekrar dene.", false);
                    }
                    return;
                }

                updateLicenseStateFromApi(result);
                if (!applyCourseContent(result.content)) {
                    rejectStoredLicense("Ders içerikleri yüklenemedi.", false);
                    return;
                }
            } catch (error) {
                if (verificationId !== storedLicenseVerificationId) return;
                contentLoading = false;
                console.error("Kaydedilmiş lisans doğrulanamadı:", error);
                rejectStoredLicense("Lisans doğrulanamadı. İnternet bağlantını kontrol edip tekrar dene.", false);
                return;
            }

            if (verificationId !== storedLicenseVerificationId) return;
            contentLoading = false;
            licenseVerified = true;
            state.demoMode = demoMode;
            document.body.classList.remove("content-locked");
            saveState();
            watchLicense();
            syncUserName(state.userName);
            refreshAllViews();
            if (!demoMode && state.googleLinked && licenseAuth?.currentUser) {
                void synchronizeGoogleProgress(licenseAuth.currentUser);
            }
        }

        function stopLicenseWatch() {
            licenseWatchGeneration++;
            if (licenseWatchTimer) {
                clearInterval(licenseWatchTimer);
                licenseWatchTimer = null;
            }
        }

        function watchLicense() {
            stopLicenseWatch();
            if (!state.authorized || !licenseVerified) return;
            const generation = licenseWatchGeneration;
            licenseWatchTimer = setInterval(async () => {
                if (generation !== licenseWatchGeneration || licenseWatchBusy || !state.authorized || !licenseVerified) return;
                let hash = "";
                try {
                    hash = state.isTempLicense
                        ? state.tempKeyHash
                        : localStorage.getItem(KEYHASH_KEY) || "";
                } catch (error) {
                    console.warn("Lisans özeti okunamadı:", error);
                    return;
                }
                if (!hash) return;

                licenseWatchBusy = true;
                try {
                    const result = await requestContentApi({
                        licenseHash: hash,
                        deviceId: getDeviceId(),
                        validateOnly: true
                    });
                    if (generation !== licenseWatchGeneration) return;
                    if (!result.ok && result.status === 403) {
                        suspendForIpBan(result.message);
                    } else if (!result.ok && result.status === 429) {
                        showToast(result.message, true);
                    } else if (!result.ok && result.status === 401) {
                        rejectStoredLicense("Lisansın yönetici tarafından kapatıldı veya süresi doldu.", true);
                    } else if (!result.ok) {
                        console.error("Lisans durumu API üzerinden doğrulanamadı:", result.message);
                    }
                } finally {
                    licenseWatchBusy = false;
                }
            }, 60000);
        }

        // Girilen ismi anahtar kaydına yaz (yönetici panelinde görünür)
        function syncUserName(name) {
            try { presenceNameChanged(); } catch (e) {}
            if (!state.authorized || !licenseVerified || !name) return;
            const hash = state.isTempLicense
                ? state.tempKeyHash
                : (() => {
                    try { return localStorage.getItem(KEYHASH_KEY) || ""; } catch (error) { return ""; }
                })();
            if (!hash) return;
            const verificationId = storedLicenseVerificationId;
            requestContentApi({
                licenseHash: hash,
                deviceId: getDeviceId(),
                userName: String(name).slice(0, 40),
                updateProfile: true,
                validateOnly: true
            }).then((result) => {
                if (verificationId !== storedLicenseVerificationId) return;
                if (!result.ok && result.status === 403) {
                    suspendForIpBan(result.message);
                } else if (!result.ok && result.status === 429) {
                    showToast(result.message, true);
                } else if (!result.ok && result.status === 401) {
                    rejectStoredLicense("Lisansın yönetici tarafından kapatıldı veya süresi doldu.", true);
                } else if (!result.ok) {
                    console.warn("Lisans kullanıcısının adı senkronize edilemedi:", result.message);
                }
            });
        }

        // ---------------------------------------------------------------------
        // 14.6 CANLI ZİYARETÇİ TAKİBİ (çevrimiçi durumu, son görülme, geçirilen süre)
        // Her cihaz "presence/<cihazKimliği>" belgesine 60 sn'de bir sinyal yazar.
        // Süre yalnızca sekme açık VE görünürken sayılır (arka plandaki sekme sayılmaz).
        // ---------------------------------------------------------------------
        const PRESENCE_BEAT_MS = 60000;       // sinyal aralığı
        const PRESENCE_ONLINE_MS = 150000;    // bu süre içinde sinyal geldiyse "çevrimiçi"
        const PRESENCE_MAX_DELTA_S = 90;      // uyku/askıya almalara karşı tek seferde eklenecek en çok süre
        const PRESENCE_FIRST_KEY = "ktu_presence_first_v1";
        const presenceSession = { startMs: Date.now(), seconds: 0, counted: false };
        let presenceStarted = false, presenceTimer = null, presenceLastTick = 0, presenceLastVisible = false;

        function presenceDayKey(ms = Date.now()) {
            const d = new Date(ms);
            return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        }

        function presenceDevice() {
            const ua = navigator.userAgent || "";
            const os = /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Android/i.test(ua) ? "Android" : /Windows/i.test(ua) ? "Windows" : /Mac OS X|Macintosh/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Cihaz";
            const br = /Edg\//i.test(ua) ? "Edge" : /OPR\/|Opera/i.test(ua) ? "Opera" : /SamsungBrowser/i.test(ua) ? "Samsung" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "Tarayıcı";
            return os + " • " + br;
        }

        function presenceFirstSeen() {
            try {
                let v = Number(localStorage.getItem(PRESENCE_FIRST_KEY));
                if (!v) { v = Date.now(); localStorage.setItem(PRESENCE_FIRST_KEY, String(v)); }
                return v;
            } catch (e) { return presenceSession.startMs; }
        }

        function presenceBeat(opts = {}) {
            if (!db || !presenceStarted) return;
            if (auth && auth.currentUser) return; // yönetici kendi ziyaretini saymaz
            const now = Date.now();
            const visible = document.visibilityState === "visible";
            let delta = 0;
            if (presenceLastTick && presenceLastVisible) {
                delta = Math.min(Math.max(0, Math.round((now - presenceLastTick) / 1000)), PRESENCE_MAX_DELTA_S);
            }
            presenceLastTick = now;
            presenceLastVisible = visible;
            presenceSession.seconds += delta;

            const kind = state.authorized ? (state.isTempLicense ? "temp" : "key") : "guest";
            let label = "";
            if (kind === "temp") {
                const c = CLOUD_TEMP_KEYS[state.tempKeyHash];
                label = (c && c.codeLabel) || activeTempKeyLabel;
            }
            const data = {
                userName: String(state.userName || "").slice(0, 40),
                kind,
                label: String(label).slice(0, 40),
                device: presenceDevice(),
                firstSeenMs: presenceFirstSeen(),
                lastSeen: serverTimestamp(),
                lastSeenMs: now,
                online: !opts.offline,
                visible: opts.offline ? false : visible,
                sessionStartMs: presenceSession.startMs,
                sessionSeconds: presenceSession.seconds
            };
            if (delta > 0) {
                data.totalSeconds = increment(delta);
                data.daily = { [presenceDayKey(now)]: increment(delta) };
            }
            if (!presenceSession.counted) {
                data.sessionCount = increment(1);
                presenceSession.counted = true;
            }
            try { setDoc(doc(db, "presence", getDeviceId()), data, { merge: true }).catch(() => {}); } catch (e) {}
        }

        function startPresence() {
            if (presenceStarted || !db) return;
            presenceStarted = true;
            presenceBeat();
            presenceTimer = setInterval(() => presenceBeat(), PRESENCE_BEAT_MS);
            document.addEventListener("visibilitychange", () => presenceBeat());
            window.addEventListener("pagehide", () => presenceBeat({ offline: true }));
            window.addEventListener("pageshow", (e) => { if (e.persisted) { presenceLastTick = Date.now(); presenceBeat(); } });
            window.addEventListener("online", () => presenceBeat());
        }

        function presenceNameChanged() { if (presenceStarted) presenceBeat(); }

        function startCloudSync() {
            renderWeekTabs();
            if (!db) return;
            startPresence();
            syncUserName(state.userName);

            let knownNotificationIds = null;
            onSnapshot(query(collection(db, "screen_announcements"), orderBy("createdAt", "desc"), limit(20)), (snap) => {
                SCREEN_ANNOUNCEMENTS = snap.docs.map(d => ({ id: d.id, cloud: true, ...d.data() }));
                if (adminOpen) renderAdminScreenAnnouncements();
                showNextScreenAnnouncement();
            }, (e) => console.warn("Ekran duyurusu senkronu:", e.code));
            onSnapshot(query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(30)), (snap) => {
                const cloudNotifications = snap.docs.map((d) => {
                    const x = d.data();
                    return {
                        id: d.id, cloud: true,
                        badgeTitle: x.badgeTitle || x.category || "Duyuru",
                        category: x.category || "Duyuru",
                        title: x.title || "", date: x.date || "",
                        items: Array.isArray(x.items) ? x.items : []
                    };
                });
                const incomingNotifications = cloudNotifications;
                if (knownNotificationIds && incomingNotifications.some(n => !knownNotificationIds.has(n.id) && !state.readNotifications.includes(n.id))) {
                    playInterfaceSound("notification");
                }
                knownNotificationIds = new Set(incomingNotifications.map(n => n.id));
                SITE_NOTIFICATIONS = incomingNotifications;
                renderNotifications();
                if (adminOpen) renderAdminNotifs();
            }, (e) => console.warn("Bildirim senkronu:", e.code));

            onSnapshot(doc(db, "site_config", "exams"), (snap) => {
                const c = snap.exists() ? snap.data().courses : null;
                const ok = Array.isArray(c) && c.length && c.every((x) => x && Array.isArray(x.exams));
                cloudExamCourses = ok ? c : null;
                updateExamSchedule();
            }, (e) => console.warn("Sınav senkronu:", e.code));

            onSnapshot(doc(db, "site_config", "announcement"), (snap) => {
                const d = snap.exists() ? snap.data() : null;
                showBanner(d && d.active && d.text ? d : null);
                if (d && A("ab-text") && !A("ab-text").value) { A("ab-text").value = d.text || ""; A("ab-level").value = d.level || "info"; }
            }, () => {});

            onSnapshot(doc(db, "site_config", "weeks"), (snap) => {
                const w = snap.exists() ? snap.data().weeks : null;
                if (Array.isArray(w) && w.length && w.every((x) => x && x.id && x.label)) {
                    ALL_WEEKS = w.map((x) => ({ id: String(x.id), label: String(x.label), published: x.published === true }));
                }
                // 5. hafta bu sürümde hazır: eski bulut ayarları bu haftayı gizleyemesin.
                const week5 = ALL_WEEKS.find((x) => x.id === "w5");
                if (week5) { week5.label = "5. Hafta"; week5.published = true; }
                else ALL_WEEKS.push({ id: "w5", label: "5. Hafta", published: true });
                syncPublishedWeeks();
                renderWeekTabs(); renderLessons(); renderPracticeTask(0); renderQuiz(); updateProgressUI();
                if (adminOpen) renderAdminWeeks();
            }, () => {});

            watchLicense();
        }

        function showBanner(d) {
            let el = document.getElementById("live-banner");
            if (!d) { if (el) el.remove(); return; }
            const key = "ktu_banner_dismissed";
            let dismissed = ""; try { dismissed = localStorage.getItem(key) || ""; } catch (e) {}
            if (dismissed === d.text) { if (el) el.remove(); return; }
            const col = { info: "bg-white/10 border-white/25 text-slate-100", warn: "bg-amber-500/15 border-amber-400/40 text-amber-100", urgent: "bg-rose-500/20 border-rose-400/50 text-rose-100" }[d.level] || "bg-white/10 border-white/25 text-slate-100";
            if (!el) {
                el = document.createElement("div");
                el.id = "live-banner";
                document.querySelector("header.sticky").prepend(el);
            }
            el.className = `max-w-7xl mx-auto mb-2 px-4 py-2 rounded-2xl border backdrop-blur-md text-xs sm:text-sm flex items-center justify-between gap-3 animate-fade-up ${col}`;
            el.innerHTML = `<span class="font-medium">📢 ${escapeHtml(personalizeText(d.text))}</span><button type="button" aria-label="Kapat" class="px-2 py-0.5 rounded-lg hover:bg-white/15 cursor-pointer shrink-0">✕</button>`;
            el.querySelector("button").onclick = () => { try { localStorage.setItem(key, d.text); } catch (e) {} el.remove(); };
        }

        // ---- Yönetici paneli ----
        const A = (id) => document.getElementById(id);
        const trDate = () => new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
        const IN = "w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-slate-100 outline-none focus:border-sky-400";
        const BT = "px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition hover:brightness-110 ";
        const sect = (title, body) => `<section class="rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 space-y-3"><h2 class="text-sm font-bold text-white">${title}</h2>${body}</section>`;

        function buildAdmin() {
            if (A("admin-root")) return;
            const root = document.createElement("div");
            root.id = "admin-root";
            root.className = "fixed inset-0 z-[200] overflow-y-auto bg-slate-950 text-slate-100 hidden";
            root.innerHTML = `
              <div class="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
                <div class="flex items-center justify-between gap-3">
                  <h1 class="text-lg font-bold">Yönetici Paneli</h1>
                  <div class="flex gap-2">
                    <button data-act="logout" id="admin-logout" class="${BT}bg-white/10 hidden">Çıkış</button>
                    <button data-act="close" class="${BT}bg-white/10">Siteye Dön</button>
                  </div>
                </div>
                <form id="admin-login" class="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3 max-w-sm">
                  <input id="admin-email" type="email" required placeholder="E-posta" autocomplete="username" class="${IN}">
                  <input id="admin-pass" type="password" required placeholder="Şifre" autocomplete="current-password" class="${IN}">
                  <button class="${BT}bg-sky-500 text-slate-950 w-full">Giriş Yap</button>
                  <p id="admin-login-err" class="text-xs text-rose-300 hidden"></p>
                </form>
                <div id="admin-panel" class="space-y-5 hidden">
                  ${sect("Canlı Ziyaretçi Takibi", `
                    <div id="pr-summary" class="grid grid-cols-2 sm:grid-cols-4 gap-2"></div>
                    <div class="grid sm:grid-cols-[1fr_auto] gap-2">
                      <input id="pr-search" placeholder="İsim, cihaz veya anahtar ara..." class="${IN}">
                      <select id="pr-filter" class="${IN}"><option value="all">Hepsi</option><option value="online">Çevrimiçi</option><option value="offline">Çevrimdışı</option></select>
                    </div>
                    <div id="pr-list" class="space-y-2 max-h-[32rem] overflow-y-auto pr-1"></div>
                    <p class="text-[11px] text-slate-500 leading-relaxed">Çevrimiçi: son ~2,5 dakika içinde sinyal gelen cihazlar. Süre: sekme açık ve görünürken geçen aktif süredir. Yönetici olarak giriş yapmışken kendi ziyaretin sayılmaz.</p>`)}
                  ${sect("Ders Notu Ekle (Otomatik Kod & Çıktı Üretici)", `
                    <div class="grid sm:grid-cols-2 gap-2">
                      <input id="al-title" placeholder="Ders Başlığı (Örn: For Döngüsü Temelleri)" class="${IN}">
                      <input id="al-tag" placeholder="Etiket (Örn: Döngüler)" class="${IN}">
                    </div>
                    <div class="grid sm:grid-cols-2 gap-2">
                      <select id="al-week" class="${IN}"></select>
                      <button type="button" data-act="lesson-auto-gen" class="${BT}bg-indigo-500/25 border border-indigo-400/40 text-indigo-200">✨ Başlıktan Metin, Kod & Çıktı Oluştur</button>
                    </div>
                    <textarea id="al-summary" rows="2" placeholder="Ders açıklaması / özeti..." class="${IN}"></textarea>
                    <div class="grid sm:grid-cols-2 gap-2">
                      <div>
                        <label class="block text-[11px] text-slate-400 mb-1 font-mono">C# Kod Bloğu (Program.cs)</label>
                        <textarea id="al-code" rows="6" placeholder="// C# kodu buraya..." class="${IN} font-mono text-xs"></textarea>
                      </div>
                      <div>
                        <div class="flex items-center justify-between mb-1">
                          <label class="text-[11px] text-slate-400 font-mono">Konsol Çıktısı</label>
                          <button type="button" data-act="lesson-sim-out" class="text-[11px] text-sky-400 hover:underline cursor-pointer">Koddan Çıktı Üret</button>
                        </div>
                        <textarea id="al-output" rows="6" placeholder="Konsol çıktısı..." class="${IN} font-mono text-xs"></textarea>
                      </div>
                    </div>
                    <textarea id="al-notes" rows="2" placeholder="Önemli notlar (her satır bir madde)" class="${IN}"></textarea>
                    <label class="flex items-center gap-2 text-xs text-slate-300"><input id="al-notify" type="checkbox" checked> Ekleyince bildirim de yayınla</label>
                    <button data-act="lesson-add" class="${BT}bg-emerald-500 text-slate-950">Ders Notunu Yayınla</button>
                    <div id="admin-lessons-list" class="space-y-2 pt-2"></div>`)}
                  ${sect("Geçici Sınıf Lisans Anahtarları", `
                    <div class="grid sm:grid-cols-3 gap-2">
                      <input id="tk-code" placeholder="Yeni geçici anahtar" class="${IN} font-mono uppercase">
                      <input id="tk-max" type="number" min="1" max="500" value="70" placeholder="Kişi Limiti (70)" class="${IN}">
                      <input id="tk-hours" type="number" min="1" max="720" value="24" placeholder="Süre (Saat: 24)" class="${IN}">
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button data-act="tk-save" class="${BT}bg-purple-500 text-slate-950">Geçici Anahtar Tanımla / Güncelle</button>
                    </div>
                    <div id="admin-temp-keys" class="space-y-2 pt-1"></div>`)}
                  ${sect("Ekran Bildirimleri (Büyük Sürüm Duyurusu)", `
                    <p class="text-[11px] leading-relaxed text-slate-400">Büyük WEB UI güncellemelerinde ana sayfanın ortasında kare duyuru penceresi gösterir. Her ziyaretçiye her duyuru yalnızca bir kez gösterilir.</p>
                    <select id="sa-preset" class="${IN}"><option value="major">🚀 Büyük WEB UI güncellemesi</option><option value="feature">✨ Yeni özellik tanıtımı</option><option value="maintenance">🛠️ Bakım / önemli bilgilendirme</option></select>
                    <div class="grid sm:grid-cols-2 gap-2"><input id="sa-version" placeholder="Sürüm (Örn: WEB UI 16)" class="${IN}"><select id="sa-theme" class="${IN}"><option value="blue">Mavi tema</option><option value="purple">Mor tema</option><option value="green">Yeşil tema</option><option value="amber">Kehribar tema</option></select></div>
                    <input id="sa-title" placeholder="Duyuru başlığı" class="${IN}">
                    <textarea id="sa-message" rows="3" placeholder="Kısa açıklama: Bu sürümde neler değişti?" class="${IN}"></textarea>
                    <div class="grid sm:grid-cols-2 gap-2"><input id="sa-action-label" placeholder="Buton yazısı (Örn: Yenilikleri keşfet)" class="${IN}"><input id="sa-action-url" placeholder="Buton bağlantısı (Örn: #hero-section veya #tema-olustur)" class="${IN}"></div>
                    <div class="flex flex-wrap items-center gap-2"><button data-act="screen-announcement-publish" class="${BT}bg-sky-500 text-slate-950">Ekran Duyurusunu Yayınla</button><label class="flex items-center gap-2 text-xs text-slate-300"><input id="sa-active" type="checkbox" checked> Hemen göster</label></div>
                    <div id="admin-screen-announcement-list" class="space-y-2 pt-2"></div>`)}
                  ${sect("Yeni Bildirim / Duyuru Yayınla", `
                    <select id="an-cat" class="${IN}"><option>Duyuru</option><option>Yenilikler</option><option>Takvim Güncellendi</option><option>Notlar Güncellendi</option><option>Önemli</option></select>
                    <input id="an-title" placeholder="Başlık" class="${IN}">
                    <textarea id="an-items" rows="4" placeholder="Maddeler (her satır bir madde)" class="${IN}"></textarea>
                    <button data-act="publish" class="${BT}bg-sky-500 text-slate-950">Yayınla</button>
                    <div id="admin-notif-list" class="space-y-2 pt-2"></div>`)}
                  ${sect("Hafta Yayınlama", `<div id="admin-weeks" class="space-y-2"></div>
                    <div class="grid grid-cols-[110px_1fr_auto] gap-2"><input id="aw-id" placeholder="kimlik (w3)" class="${IN}"><input id="aw-label" placeholder="Etiket (3. Hafta)" class="${IN}"><button data-act="week-add" class="${BT}bg-white/10">Ekle</button></div>
                    <label class="flex items-center gap-2 text-xs text-slate-300"><input id="aw-notify" type="checkbox" checked> Yayınlayınca bildirim gönder</label>
                    <p class="text-[11px] text-slate-500">Dosyada weekId'si bu kimlikle eşleşen dersler, hafta yayınlanınca görünür.</p>`)}
                  ${sect("Canlı Duyuru Bandı", `
                    <input id="ab-text" placeholder="Sitenin en üstünde görünecek kısa duyuru" maxlength="160" class="${IN}">
                    <select id="ab-level" class="${IN}"><option value="info">Bilgi (mavi)</option><option value="warn">Uyarı (sarı)</option><option value="urgent">Acil (kırmızı)</option></select>
                    <div class="flex gap-2"><button data-act="ann-save" class="${BT}bg-sky-500 text-slate-950">Yayınla</button><button data-act="ann-off" class="${BT}bg-white/10">Bandı Kapat</button></div>`)}
                  ${sect("Sınav misafir erişimi", invitePanel(IN, BT))}
                  ${sect("Sınav Tarihleri", `<div id="admin-exams" class="space-y-4"></div>
                    <label class="flex items-center gap-2 text-xs text-slate-300"><input id="ae-notify" type="checkbox" checked> Kaydedince bildirim de yayınla</label>
                    <button data-act="save-exams" class="${BT}bg-sky-500 text-slate-950">Sınav Tarihlerini Kaydet</button>`)}
                  ${sect("Lisans Anahtarları", `<p id="admin-keys-sum" class="text-xs text-slate-400"></p><div id="admin-keys" class="space-y-2"></div>
                    <p class="text-[11px] text-slate-500">Kapat: erişim açık cihazlarda da anında kilitlenir. Sıfırla: anahtar tekrar 1 kez kullanılabilir olur.</p>`)}
                  ${sect("IP Engellemeleri", `<p id="admin-rate-limits-sum" class="text-xs text-slate-400"></p><div id="admin-rate-limits" class="space-y-2"></div>`)}
                  ${sect("Kurulum", `
                    <p class="text-xs text-slate-300">Giriş yaptığın hesabın UID'si (Firestore kurallarında kullanılacak):</p>
                    <code id="admin-uid" class="block text-xs p-2 rounded-lg bg-black/40 break-all select-all"></code>
                    <button data-act="seed" class="${BT}bg-white/10">Mevcut Bildirim ve Sınav Verilerini Buluta Aktar</button>`)}
                </div>
              </div>`;
            document.body.appendChild(root);
            A("pr-search").addEventListener("input", renderAdminPresence);
            A("pr-filter").addEventListener("change", renderAdminPresence);

            const screenPresetDefaults = {
                major: { icon: "🚀", badge: "BÜYÜK GÜNCELLEME", title: "Yeni WEB UI sürümü yayında!", message: "Sitemiz yenilendi. Yeni özellikleri keşfetmek için hemen göz at.", action: "Yenilikleri keşfet", theme: "blue" },
                feature: { icon: "✨", badge: "YENİ ÖZELLİK", title: "Yeni özellik seni bekliyor!", message: "Siteye eklenen yeni araç ve geliştirmeleri keşfet.", action: "Özelliği incele", theme: "purple" },
                maintenance: { icon: "🛠️", badge: "ÖNEMLİ BİLGİLENDİRME", title: "Sana önemli bir duyurumuz var", message: "Site kullanımıyla ilgili önemli bilgilendirmeyi buradan takip edebilirsin.", action: "Detayları gör", theme: "amber" }
            };
            A("sa-preset").addEventListener("change", () => {
                const d = screenPresetDefaults[A("sa-preset").value] || screenPresetDefaults.major;
                A("sa-title").value = d.title; A("sa-message").value = d.message;
                A("sa-action-label").value = d.action; A("sa-theme").value = d.theme;
            });
            A("sa-preset").dispatchEvent(new Event("change"));

            const run = async (fn) => { try { await fn(); } catch (err) { showToast("Hata: " + (err.code || err.message), true); } };

            A("admin-login").addEventListener("submit", (e) => {
                e.preventDefault();
                run(async () => {
                    const box = A("admin-login-err");
                    box.classList.add("hidden");
                    try { await signInWithEmailAndPassword(auth, A("admin-email").value.trim(), A("admin-pass").value); }
                    catch (err) { box.textContent = "Giriş başarısız (" + (err.code || "hata") + ")"; box.classList.remove("hidden"); }
                });
            });

            root.addEventListener("click", (e) => {
                const b = e.target.closest("[data-act]");
                if (!b) return;
                const act = b.dataset.act, id = b.dataset.id;
                run(async () => {
                    if (act === "close") closeAdmin();
                    else if (act === "logout") await signOut(auth);
                    else if (act === "pr-del") {
                        if (confirm("Bu ziyaretçi kaydı silinsin mi?")) await deleteDoc(doc(db, "presence", id));
                    }
                    else if (act === "screen-announcement-publish") {
                        const title = A("sa-title").value.trim();
                        const message = A("sa-message").value.trim();
                        if (!title || !message) { showToast("Duyuru başlığı ve açıklaması gerekli.", true); return; }
                        const preset = A("sa-preset").value;
                        const defaults = { major: { icon: "🚀", badge: "BÜYÜK GÜNCELLEME" }, feature: { icon: "✨", badge: "YENİ ÖZELLİK" }, maintenance: { icon: "🛠️", badge: "ÖNEMLİ BİLGİLENDİRME" } }[preset];
                        const actionUrl = A("sa-action-url").value.trim();
                        if (actionUrl && !/^(https?:\/\/|#|\/)/i.test(actionUrl)) { showToast("Buton bağlantısı https://, / veya # ile başlamalı.", true); return; }
                        await addDoc(collection(db, "screen_announcements"), {
                            preset, icon: defaults.icon, badge: defaults.badge,
                            version: A("sa-version").value.trim(), title, message,
                            theme: A("sa-theme").value, actionLabel: A("sa-action-label").value.trim() || "Yenilikleri keşfet",
                            actionUrl, active: A("sa-active").checked, createdAtMs: Date.now(), createdAt: serverTimestamp()
                        });
                        A("sa-title").value = ""; A("sa-message").value = ""; A("sa-version").value = "";
                        A("sa-action-url").value = "";
                        showToast("Ekran duyurusu yayınlandı.", true);
                    } else if (act === "screen-announcement-del") {
                        if (confirm("Bu ekran duyurusu silinsin mi?")) await deleteDoc(doc(db, "screen_announcements", id));
                    } else if (act === "publish") {
                        const title = A("an-title").value.trim();
                        const items = A("an-items").value.split("\n").map((x) => x.trim()).filter(Boolean);
                        if (!title) { showToast("Başlık gerekli.", true); return; }
                        const cat = A("an-cat").value;
                        await addDoc(collection(db, "notifications"), { badgeTitle: cat, category: cat, title, date: trDate(), items, createdAt: serverTimestamp() });
                        A("an-title").value = ""; A("an-items").value = "";
                        showToast("Bildirim yayınlandı.", true);
                    } else if (act === "week-toggle" || act === "week-del" || act === "week-add") {
                        let list = ALL_WEEKS.map((w) => ({ ...w })), opened = null;
                        if (act === "week-toggle") { const w = list.find((x) => x.id === id); w.published = !w.published; if (w.published) opened = w; }
                        else if (act === "week-del") { if (!confirm("Bu hafta listeden silinsin mi?")) return; list = list.filter((x) => x.id !== id); }
                        else {
                            const nid = A("aw-id").value.trim().toLowerCase().replace(/[^a-z0-9-]/g, ""), label = A("aw-label").value.trim();
                            if (!nid || !label || list.some((x) => x.id === nid)) { showToast("Geçerli ve benzersiz bir kimlik ile etiket gir.", true); return; }
                            list.push({ id: nid, label, published: false });
                            A("aw-id").value = ""; A("aw-label").value = "";
                        }
                        await setDoc(doc(db, "site_config", "weeks"), { weeks: list, updatedAt: serverTimestamp() });
                        if (opened && A("aw-notify").checked) {
                            await addDoc(collection(db, "notifications"), { badgeTitle: "Yeni Hafta", category: "Notlar Güncellendi", title: opened.label + " yayında", date: trDate(), items: ["Yeni hafta ders notları eklendi, ders notları bölümüne göz at."], createdAt: serverTimestamp() });
                        }
                        showToast("Hafta listesi güncellendi.", true);
                    } else if (act === "ann-save") {
                        const text = A("ab-text").value.trim();
                        if (!text) { showToast("Duyuru metni gerekli.", true); return; }
                        await setDoc(doc(db, "site_config", "announcement"), { text, level: A("ab-level").value, active: true, updatedAt: serverTimestamp() });
                        showToast("Duyuru bandı yayında.", true);
                    } else if (act === "ann-off") {
                        await setDoc(doc(db, "site_config", "announcement"), { text: A("ab-text").value.trim(), level: A("ab-level").value, active: false, updatedAt: serverTimestamp() });
                        showToast("Duyuru bandı kapatıldı.", true);
                    } else if (act === "notif-del") {
                        if (confirm("Bu bildirim silinsin mi?")) await deleteDoc(doc(db, "notifications", id));
                    } else if (act === "save-exams") {
                        const courses = JSON.parse(JSON.stringify(CURRENT_COURSES));
                        document.querySelectorAll("#admin-exams [data-c]").forEach((el) => {
                            const ex = courses[+el.dataset.c].exams[+el.dataset.e];
                            if (el.dataset.f === "d" && el.value) ex.dateISO = el.value.slice(0, 16) + ":00+03:00";
                            if (el.dataset.f === "r") ex.room = el.value.trim();
                        });
                        await setDoc(doc(db, "site_config", "exams"), { courses, updatedAt: serverTimestamp() });
                        if (A("ae-notify").checked) {
                            await addDoc(collection(db, "notifications"), { badgeTitle: "Sınav Takvimi", category: "Takvim Güncellendi", title: "Sınav tarihleri güncellendi", date: trDate(), items: ["Sınav Takvimi sayfasını kontrol et."], createdAt: serverTimestamp() });
                        }
                        showToast("Sınav tarihleri kaydedildi.", true);
                    } else if (act === "key-toggle") {
                        await updateDoc(doc(db, "access_keys", id), { revoked: b.dataset.rev !== "1" });
                    } else if (act === "key-reset") {
                        if (confirm("Anahtar sıfırlansın ve tekrar kullanılabilir olsun mu?")) await deleteDoc(doc(db, "access_keys", id));
                    } else if (act === "key-note") {
                        const k = adminKeys.find((x) => x.id === id);
                        const note = prompt("Bu anahtar kimde? (not)", (k && k.note) || "");
                        if (note !== null) await updateDoc(doc(db, "access_keys", id), { note: note.trim() });
                    } else if (act === "rate-unban") {
                        if (!/^(?:[a-f0-9]{64}|[0-9a-f:.]+)$/i.test(id || "")) {
                            showToast("IP engel kaydı geçersiz.", true);
                            return;
                        }
                        await deleteDoc(doc(db, "rate_limits", id));
                        showToast("IP engeli kaldırıldı ve başarısız deneme sayacı sıfırlandı.", true);
                    } else if (act === "seed") {
                        if (!confirm("Sitedeki mevcut bildirimler ve sınav takvimi Firestore'a yazılsın mı?")) return;
                        for (let i = 0; i < BUILTIN_NOTIFICATIONS.length; i++) {
                            const n = BUILTIN_NOTIFICATIONS[i];
                            const { id: nid, ...rest } = n;
                            await setDoc(doc(db, "notifications", nid), { ...rest, createdAt: new Date(Date.now() - (i + 1) * 60000) });
                        }
                        await setDoc(doc(db, "site_config", "exams"), { courses: OFFICIAL_COURSE_EXAMS, updatedAt: serverTimestamp() });
                        showToast("Veriler buluta aktarıldı.", true);
                    } else if (act === "lesson-auto-gen") {
                        const title = A("al-title").value.trim();
                        if (!title) { showToast("Önce ders başlığını yaz.", true); return; }
                        const gen = generateLessonFromTitle(title);
                        if (!A("al-tag").value.trim()) A("al-tag").value = gen.tag;
                        A("al-summary").value = gen.summary;
                        A("al-code").value = gen.code;
                        A("al-output").value = gen.output;
                        A("al-notes").value = gen.notes.join("\n");
                        showToast("Başlığa göre metin, C# kodu ve çıktı oluşturuldu!");
                    } else if (act === "lesson-sim-out") {
                        const code = A("al-code").value;
                        if (!code.trim()) { showToast("Önce C# kod bloğunu yaz.", true); return; }
                        A("al-output").value = simulateCSharpOutput(code);
                        showToast("Koddan konsol çıktısı üretildi.");
                    } else if (act === "lesson-add") {
                        const title = A("al-title").value.trim();
                        if (!title) { showToast("Ders başlığı gerekli.", true); return; }
                        const code = A("al-code").value.trim() || generateLessonFromTitle(title).code;
                        const output = A("al-output").value.trim() || simulateCSharpOutput(code);
                        const summary = A("al-summary").value.trim() || `${title} konusunun C# sözdizimi, örnek uygulaması ve konsol çıktısı.`;
                        const tag = A("al-tag").value.trim() || "Ders Notu";
                        const weekId = A("al-week").value || "w1-2";
                        const notes = A("al-notes").value.split("\n").map(x => x.trim()).filter(Boolean);
                        await addDoc(collection(db, "custom_lessons"), {
                            title, tag, weekId, summary, code, output, notes,
                            createdAt: serverTimestamp()
                        });
                        if (A("al-notify").checked) {
                            await addDoc(collection(db, "notifications"), {
                                badgeTitle: "Yeni Ders Notu",
                                category: "Notlar Güncellendi",
                                title: `${title} eklendi`,
                                date: trDate(),
                                items: [summary],
                                createdAt: serverTimestamp()
                            });
                        }
                        A("al-title").value = ""; A("al-tag").value = ""; A("al-summary").value = "";
                        A("al-code").value = ""; A("al-output").value = ""; A("al-notes").value = "";
                        showToast("Yeni ders notu eklendi!", true);
                    } else if (act === "lesson-del") {
                        if (confirm("Bu ders notu silinsin mi?")) await deleteDoc(doc(db, "custom_lessons", id));
                    } else if (act === "tk-save") {
                        const rawCode = A("tk-code").value.trim().toUpperCase();
                        if (!rawCode) { showToast("Geçici lisans anahtarı gerekli.", true); return; }
                        const maxUses = Math.max(1, parseInt(A("tk-max").value, 10) || 70);
                        const durationHours = Math.max(1, parseInt(A("tk-hours").value, 10) || 24);
                        const h = await sha256Hex(rawCode);
                        await setDoc(doc(db, "temp_keys", h), {
                            codeLabel: rawCode,
                            maxUses,
                            durationHours,
                            active: true,
                            createdAtMs: Date.now(),
                            updatedAt: serverTimestamp()
                        }, { merge: true });
                        A("tk-code").value = "";
                        showToast(`${rawCode} geçici anahtarı kaydedildi.`, true);
                    } else if (act === "tk-toggle") {
                        const cur = CLOUD_TEMP_KEYS[id];
                        await updateDoc(doc(db, "temp_keys", id), { active: !(cur && cur.active !== false) });
                        showToast("Geçici anahtar durumu güncellendi.", true);
                    } else if (act === "tk-reset") {
                        if (confirm("Sayaç, oturum geçmişi ve cihaz listesi sıfırlansın mı?")) {
                            await updateDoc(doc(db, "temp_keys", id), { usedCount: 0, usedDevices: [], sessions: {}, active: true, createdAtMs: Date.now() });
                            showToast("Geçici anahtar kotası ve oturumlar sıfırlandı.", true);
                        }
                    } else if (act === "tk-dev-revoke") {
                        const devId = b.dataset.dev;
                        const cur = CLOUD_TEMP_KEYS[id];
                        const isRev = cur && cur.sessions && cur.sessions[devId] && cur.sessions[devId].revoked === true;
                        await updateDoc(doc(db, "temp_keys", id), { [`sessions.${devId}.revoked`]: !isRev });
                        showToast(!isRev ? "Öğrenci erişimi anında kapatıldı." : "Öğrenci erişimi tekrar açıldı.", true);
                    } else if (act === "tk-del") {
                        if (confirm("Bu geçici anahtar silinsin mi?")) await deleteDoc(doc(db, "temp_keys", id));
                    }
                });
            });

            const watchInvites = setupInvites(db, showToast);
            onAuthStateChanged(auth, (user) => {
                watchInvites(user);
                A("admin-login").classList.toggle("hidden", !!user);
                A("admin-panel").classList.toggle("hidden", !user);
                A("admin-logout").classList.toggle("hidden", !user);
                if (unsubAdminKeys) { unsubAdminKeys(); unsubAdminKeys = null; }
                if (unsubAdminRateLimits) { unsubAdminRateLimits(); unsubAdminRateLimits = null; }
                if (unsubAdminLessons) { unsubAdminLessons(); unsubAdminLessons = null; }
                if (unsubAdminTempKeys) { unsubAdminTempKeys(); unsubAdminTempKeys = null; }
                if (unsubAdminPresence) { unsubAdminPresence(); unsubAdminPresence = null; }
                if (adminPresenceTimer) { clearInterval(adminPresenceTimer); adminPresenceTimer = null; }
                if (!user) {
                    adminRateLimits = [];
                    CLOUD_TEMP_KEYS = {};
                    renderAdminTempKeys();
                    renderAdminRateLimits();
                    return;
                }
                startAdminPresence();
                A("admin-uid").textContent = user.uid;
                renderAdminNotifs();
                renderAdminScreenAnnouncements();
                renderAdminExams();
                renderAdminWeeks();
                renderAdminLessons();
                renderAdminTempKeys();
                unsubAdminKeys = onSnapshot(collection(db, "access_keys"), (snap) => {
                    adminKeys = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
                    renderAdminKeys();
                }, (err) => { A("admin-keys").innerHTML = `<p class="text-xs text-rose-300">Liste okunamadı (${escapeHtml(err.code || "")}). Firestore kurallarına admin UID'ni ekledin mi?</p>`; });
                unsubAdminLessons = onSnapshot(query(collection(db, "custom_lessons"), orderBy("createdAt", "asc")), (snap) => {
                    CLOUD_LESSONS = snap.docs.map((d) => ({ cloudDocId: d.id, id: "cl-" + d.id, ...d.data() }));
                    renderLessons();
                    updateProgressUI();
                    if (adminOpen) renderAdminLessons();
                }, (error) => {
                    console.error("Yönetici özel dersleri okunamadı:", error);
                });
                unsubAdminTempKeys = onSnapshot(collection(db, "temp_keys"), (snap) => {
                    const map = {};
                    snap.docs.forEach((d) => { map[d.id] = { id: d.id, ...d.data() }; });
                    CLOUD_TEMP_KEYS = map;
                    if (adminOpen) renderAdminTempKeys();
                }, (error) => {
                    console.error("Yönetici geçici anahtarları okunamadı:", error);
                });
                unsubAdminRateLimits = onSnapshot(collection(db, "rate_limits"), (snap) => {
                    adminRateLimits = snap.docs.map((document) => ({ ...document.data(), id: document.id }));
                    renderAdminRateLimits();
                }, (error) => {
                    console.error("Yönetici IP engel kayıtları okunamadı:", error);
                    const list = A("admin-rate-limits");
                    if (list) list.innerHTML = `<p class="text-xs text-rose-300">IP engel kayıtları okunamadı (${escapeHtml(error.code || "")}).</p>`;
                });
            });
        }

        function renderAdminNotifs() {
            const el = A("admin-notif-list");
            if (!el) return;
            const cloud = SITE_NOTIFICATIONS.filter((n) => n.cloud);
            el.innerHTML = cloud.length ? cloud.map((n) => `
                <div class="flex items-start justify-between gap-3 p-3 rounded-xl bg-black/30 text-xs">
                  <div><div class="font-semibold text-white">${escapeHtml(n.title)}</div><div class="text-slate-400">${escapeHtml(n.category)} • ${escapeHtml(n.date)}</div></div>
                  <button data-act="notif-del" data-id="${escapeHtml(n.id)}" class="${BT}bg-rose-500/20 text-rose-300 shrink-0">Sil</button>
                </div>`).join("") : `<p class="text-xs text-slate-400">Henüz yayınlanmış bildirim yok.</p>`;
        }

        function renderAdminExams() {
            const el = A("admin-exams");
            if (!el) return;
            el.innerHTML = CURRENT_COURSES.map((c, ci) => `
                <div class="space-y-1.5">
                  <div class="text-xs font-bold text-white">${escapeHtml(c.course)} <span class="text-slate-500 font-normal">${escapeHtml(c.code || "")}</span></div>
                  ${c.exams.map((x, ei) => `
                    <div class="grid grid-cols-[88px_1fr_1fr] gap-2 items-center">
                      <span class="text-[11px] text-slate-400">${escapeHtml(x.type)}</span>
                      <input type="datetime-local" data-c="${ci}" data-e="${ei}" data-f="d" value="${escapeHtml(String(x.dateISO).slice(0, 16))}" class="${IN}">
                      <input data-c="${ci}" data-e="${ei}" data-f="r" value="${escapeHtml(x.room || "")}" placeholder="Salon" class="${IN}">
                    </div>`).join("")}
                </div>`).join("");
        }

        function renderAdminRateLimits() {
            const summary = A("admin-rate-limits-sum");
            const list = A("admin-rate-limits");
            if (!summary || !list) return;

            const timestampMs = (value) => {
                if (value && typeof value.toMillis === "function") return value.toMillis();
                if (value && typeof value.toDate === "function") return value.toDate().getTime();
                if (value instanceof Date) return value.getTime();
                return 0;
            };
            const now = Date.now();
            const rows = adminRateLimits.map((record) => {
                let bannedUntil = timestampMs(record.bannedUntil);
                if (!bannedUntil && record.banned === true) {
                    const lastUpdated = timestampMs(record.updatedAt);
                    bannedUntil = lastUpdated ? lastUpdated + 24 * 60 * 60 * 1000 : now + 24 * 60 * 60 * 1000;
                }
                return { ...record, bannedUntilMs: bannedUntil };
            }).filter((record) => record.banned === true && record.bannedUntilMs > now)
                .sort((a, b) => a.bannedUntilMs - b.bannedUntilMs);

            summary.textContent = `${rows.length} aktif IP engeli`;
            list.innerHTML = rows.length ? rows.map((record) => {
                const expiry = new Date(record.bannedUntilMs).toLocaleString("tr-TR");
                const ip = record.ipAddress || record.ip || `IP özeti: ${record.id}`;
                return `
                <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-black/30 text-xs">
                  <div class="min-w-0 space-y-1">
                    <code class="block break-all text-slate-200">${escapeHtml(ip)}</code>
                    <div class="text-slate-400">${Number(record.failedAttempts) || 0} başarısız deneme • Engel bitişi: ${escapeHtml(expiry)}</div>
                  </div>
                  <button data-act="rate-unban" data-id="${escapeHtml(record.id)}" class="${BT}bg-emerald-500/20 text-emerald-300 shrink-0">Engeli Kaldır</button>
                </div>`;
            }).join("") : `<p class="text-xs text-slate-400">Aktif IP engeli bulunmuyor.</p>`;
        }

        function renderAdminKeys() {
            const rows = adminKeys.slice().sort((a, b) => ((b.usedAt && b.usedAt.seconds) || 0) - ((a.usedAt && a.usedAt.seconds) || 0));
            A("admin-keys-sum").textContent = `${rows.length} / ${VALID_KEY_COUNT} anahtar kullanıldı`;
            A("admin-keys").innerHTML = rows.length ? rows.map((k) => {
                const when = k.usedAt && k.usedAt.toDate ? k.usedAt.toDate().toLocaleString("tr-TR") : "-";
                const rev = k.revoked === true;
                return `
                <div class="p-3 rounded-xl bg-black/30 text-xs space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0"><b class="text-sm text-white truncate">${escapeHtml(k.userName || "İsim girilmedi")}</b><code class="text-slate-500">${escapeHtml(k.id.slice(0, 8))}…</code></div>
                    <span class="px-2 py-0.5 rounded-md ${rev ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}">${rev ? "Kapalı" : "Aktif"}</span>
                  </div>
                  <div class="text-slate-400">${escapeHtml(when)} • ${escapeHtml(k.deviceHint || "")}${k.note ? " • <b class='text-slate-200'>" + escapeHtml(k.note) + "</b>" : ""}</div>
                  <div class="flex flex-wrap gap-2">
                    <button data-act="key-toggle" data-id="${escapeHtml(k.id)}" data-rev="${rev ? 1 : 0}" class="${BT}${rev ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">${rev ? "Erişimi Aç" : "Erişimi Kapat"}</button>
                    <button data-act="key-note" data-id="${escapeHtml(k.id)}" class="${BT}bg-white/10">Not</button>
                    <button data-act="key-reset" data-id="${escapeHtml(k.id)}" class="${BT}bg-white/10">Sıfırla</button>
                  </div>
                </div>`;
            }).join("") : `<p class="text-xs text-slate-400">Henüz kullanılan anahtar yok.</p>`;
        }


        // ---- Canlı ziyaretçi takibi: yönetici görünümü ----
        function presenceFmtDur(sec) {
            sec = Math.max(0, Math.round(Number(sec) || 0));
            if (sec < 60) return sec + " sn";
            const m = Math.floor(sec / 60);
            if (m < 60) return m + " dk";
            const h = Math.floor(m / 60), r = m % 60;
            return h + " sa" + (r ? " " + r + " dk" : "");
        }

        function presenceAgo(ms) {
            const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
            if (s < 60) return "az önce";
            const m = Math.floor(s / 60);
            if (m < 60) return m + " dk önce";
            const h = Math.floor(m / 60);
            if (h < 24) return h + " sa önce";
            return Math.floor(h / 24) + " gün önce";
        }

        function presenceRowInfo(p, now) {
            const ls = (p.lastSeen && p.lastSeen.toMillis ? p.lastSeen.toMillis() : 0) || Number(p.lastSeenMs) || 0;
            const fresh = ls && (now - ls) < PRESENCE_ONLINE_MS && p.online !== false;
            const status = !fresh ? "offline" : (p.visible === false ? "away" : "online");
            return { ls, status };
        }

        function startAdminPresence() {
            adminPresence = [];
            adminPresenceErr = "";
            renderAdminPresence();
            unsubAdminPresence = onSnapshot(collection(db, "presence"), (snap) => {
                adminPresenceErr = "";
                adminPresence = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
                renderAdminPresence();
            }, (err) => {
                adminPresenceErr = err && err.code || "hata";
                renderAdminPresence();
            });
            adminPresenceTimer = setInterval(renderAdminPresence, 15000);
        }

        function renderAdminPresence() {
            const list = A("pr-list");
            if (!list) return;
            if (adminPresenceErr) {
                list.innerHTML = `<p class="text-xs text-rose-300">Liste okunamadı (${escapeHtml(adminPresenceErr)}). Firestore kurallarına "presence" bölümünü eklediğinden emin ol.</p>`;
                A("pr-summary").innerHTML = "";
                return;
            }
            const now = Date.now();
            const today = presenceDayKey(now);
            const q = (A("pr-search").value || "").trim().toLocaleLowerCase("tr-TR");
            const f = A("pr-filter").value;
            const all = adminPresence.map((p) => ({ p, ...presenceRowInfo(p, now) }));

            const cOnline = all.filter((r) => r.status === "online").length;
            const cAway = all.filter((r) => r.status === "away").length;
            const cToday = all.filter((r) => r.ls && presenceDayKey(r.ls) === today).length;
            const totalSec = all.reduce((t, r) => t + (Number(r.p.totalSeconds) || 0), 0);
            const card = (label, value, cls, sub) => `<div class="p-3 rounded-xl bg-black/30 border border-white/10"><div class="text-[11px] text-slate-400">${label}</div><div class="text-xl font-bold ${cls}">${value}</div>${sub ? `<div class="text-[10px] text-slate-500">${sub}</div>` : ""}</div>`;
            A("pr-summary").innerHTML =
                card("Çevrimiçi", cOnline, "text-emerald-300", cAway ? cAway + " kişi uzakta" : "şu an sitede") +
                card("Bugün Giren", cToday, "text-sky-300", "bugün sinyal veren") +
                card("Kayıtlı Cihaz", all.length, "text-white", "toplam") +
                card("Toplam Süre", presenceFmtDur(totalSec), "text-purple-300", "tüm cihazlar");

            const order = { online: 0, away: 1, offline: 2 };
            const rows = all
                .filter((r) => f === "all" || (f === "online" ? r.status !== "offline" : r.status === "offline"))
                .filter((r) => !q || [r.p.userName, r.p.label, r.p.device, r.p.kind === "guest" ? "misafir" : ""].join(" ").toLocaleLowerCase("tr-TR").includes(q))
                .sort((a, b) => (order[a.status] - order[b.status]) || (b.ls - a.ls));

            list.innerHTML = rows.length ? rows.map(({ p, ls, status }) => {
                const name = p.userName || (p.kind === "guest" ? "Misafir" : "İsim girilmedi");
                const badge = p.kind === "temp"
                    ? `<span class="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px]">Geçici${p.label ? " • " + escapeHtml(p.label) : ""}</span>`
                    : p.kind === "key"
                        ? `<span class="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px]">Tek kullanımlık</span>`
                        : `<span class="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-400 text-[10px]">Misafir</span>`;
                const dot = status === "online"
                    ? `<span class="relative flex h-2.5 w-2.5 shrink-0"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span></span>`
                    : status === "away"
                        ? `<span class="inline-flex rounded-full h-2.5 w-2.5 bg-amber-400 shrink-0"></span>`
                        : `<span class="inline-flex rounded-full h-2.5 w-2.5 bg-slate-600 shrink-0"></span>`;
                const when = ls ? new Date(ls).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "-";
                const statusText = status === "online"
                    ? `<span class="text-emerald-300 font-semibold">Çevrimiçi</span> • oturum süresi ${presenceFmtDur((now - (Number(p.sessionStartMs) || now)) / 1000)}`
                    : status === "away"
                        ? `<span class="text-amber-300 font-semibold">Uzakta</span> (sekme arka planda) • son sinyal ${presenceAgo(ls)}`
                        : `<span class="text-slate-400 font-semibold">Çevrimdışı</span> • son görülme ${presenceAgo(ls)} (${escapeHtml(when)})`;
                const todaySec = p.daily && p.daily[today] ? p.daily[today] : 0;
                return `
                <div class="p-3 rounded-xl bg-black/30 text-xs space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">${dot}<b class="text-sm text-white truncate">${escapeHtml(name)}</b>${badge}</div>
                    <button data-act="pr-del" data-id="${escapeHtml(p.id)}" title="Kaydı sil" class="px-2 py-1 rounded-lg text-[10px] bg-white/10 text-slate-300 cursor-pointer shrink-0">Sil</button>
                  </div>
                  <div class="text-slate-300">${statusText}</div>
                  <div class="text-slate-400">Bugün <b class="text-slate-200">${todaySec ? presenceFmtDur(todaySec) : "—"}</b> • Toplam <b class="text-slate-200">${presenceFmtDur(p.totalSeconds)}</b> • ${status === "offline" ? "Son oturum" : "Bu oturum"} ${presenceFmtDur(p.sessionSeconds)} • ${Number(p.sessionCount) || 1} oturum • ${escapeHtml(p.device || "")}</div>
                </div>`;
            }).join("") : `<p class="text-xs text-slate-400">${all.length ? "Aramayla eşleşen ziyaretçi yok." : "Henüz kayıtlı ziyaretçi yok. Birisi siteyi açtığında burada görünür."}</p>`;
        }

        function simulateCSharpOutput(code) {
            const lines = [];
            const vars = { ogrenci: "{isim}", okul: "KTÜ Trabzon MYO" };
            code.split(/\r?\n/).forEach(raw => {
                const line = raw.trim();
                const assign = line.match(/^(?:const\s+)?(?:int|double|string|char|bool)\s+(\w+)\s*=\s*(.+);$/);
                if (assign) {
                    let val = assign[2].trim().replace(/^["']|["']$/g, "");
                    vars[assign[1]] = val;
                }
                const wl = line.match(/Console\.Write(Line)?\s*\((.+)\)\s*;/);
                if (wl) {
                    let expr = wl[2].trim();
                    if (expr.startsWith('$"') && expr.endsWith('"')) {
                        expr = expr.slice(2, -1).replace(/\{(\w+)\}/g, (_, k) => vars[k] !== undefined ? vars[k] : `{${k}}`);
                    } else if (expr.startsWith('"') && expr.endsWith('"')) {
                        expr = expr.slice(1, -1);
                    } else if (vars[expr] !== undefined) {
                        expr = vars[expr];
                    }
                    expr = expr.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"');
                    lines.push(expr);
                }
            });
            return lines.length ? lines.join("\n") : "Program başarıyla çalıştı. (Çıktı üretildi)";
        }

        function generateLessonFromTitle(title) {
            const low = title.toLocaleLowerCase("tr");
            if (low.includes("for")) {
                return {
                    tag: "Döngüler",
                    summary: `${title}: Başlangıç, koşul ve artış adımlarıyla belirli sayıda tekrar eden işlemleri gerçekleştirme.`,
                    code: `// ${title}\nstring ogrenci = "{isim}";\nfor (int i = 1; i <= 5; i++)\n{\n    Console.WriteLine($"{ogrenci} -> Adım: {i}");\n}`,
                    output: `{isim} -> Adım: 1\n{isim} -> Adım: 2\n{isim} -> Adım: 3\n{isim} -> Adım: 4\n{isim} -> Adım: 5`,
                    notes: [
                        "for döngüsü tekrar sayısı önceden bilindiğinde en ideal döngü yapısıdır.",
                        "Döngü sayacı (i) her tur sonunda artış miktarı kadar güncellenir."
                    ]
                };
            }
            if (low.includes("while")) {
                return {
                    tag: "Döngüler",
                    summary: `${title}: Koşul doğru (true) olduğu sürece kod bloğunu tekrar tekrar çalıştıran döngü yapısı.`,
                    code: `// ${title}\nint sayac = 1;\nwhile (sayac <= 3)\n{\n    Console.WriteLine($"Tur: {sayac}");\n    sayac++;\n}`,
                    output: `Tur: 1\nTur: 2\nTur: 3`,
                    notes: [
                        "Sonsuz döngüye girmemek için döngü içinde koşulu değiştiren bir sayaç bulunmalıdır.",
                        "do-while döngüsü koşul yanlış olsa bile bloğu en az 1 kez çalıştırır."
                    ]
                };
            }
            if (low.includes("dizi") || low.includes("array")) {
                return {
                    tag: "Diziler",
                    summary: `${title}: Aynı veri tipindeki birden fazla değeri tek bir değişken adı altında indekslerle saklama.`,
                    code: `// ${title}\nint[] notlar = { 75, 88, 92 };\nConsole.WriteLine($"İlk not: {notlar[0]} | Son not: {notlar[2]}");`,
                    output: `İlk not: 75 | Son not: 92`,
                    notes: [
                        "C# dizilerinde indeks numarası daima 0'dan başlar.",
                        "Dizi eleman sayısına .Length özelliği ile ulaşılır."
                    ]
                };
            }
            return {
                tag: "C# Konu Anlatımı",
                summary: `${title} konusunun temel çalışma mantığı, C# kod örneği ve konsol çıktısı.`,
                code: `// ${title}\nstring ogrenci = "{isim}";\nstring konu = "${title.replace(/"/g, "'")}";\nConsole.WriteLine($"Öğrenci: {ogrenci} | Konu: {konu}");`,
                output: `Öğrenci: {isim} | Konu: ${title}`,
                notes: [
                    `${title} yapısında noktalı virgül (;) ve süslü parantez ({}) kullanımına dikkat edilmelidir.`,
                    "Kod örneklerini Visual Studio ortamında test ederek pekiştirebilirsin."
                ]
            };
        }

        function renderAdminLessons() {
            const weekSel = A("al-week");
            if (weekSel) {
                weekSel.innerHTML = ALL_WEEKS.map(w => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.label)} (${escapeHtml(w.id)})</option>`).join("");
            }
            const el = A("admin-lessons-list");
            if (!el) return;
            el.innerHTML = CLOUD_LESSONS.length ? CLOUD_LESSONS.map(l => `
                <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/30 text-xs">
                  <div class="min-w-0">
                    <div class="font-semibold text-white truncate">${escapeHtml(l.title)}</div>
                    <div class="text-slate-400">${escapeHtml(l.tag || "")} • Hafta: ${escapeHtml(l.weekId || "w1-2")}</div>
                  </div>
                  <button data-act="lesson-del" data-id="${escapeHtml(l.cloudDocId)}" class="${BT}bg-rose-500/20 text-rose-300 shrink-0">Sil</button>
                </div>`).join("") : `<p class="text-xs text-slate-500">Henüz panelden eklenmiş özel ders notu yok.</p>`;
        }

        function renderAdminTempKeys() {
            const el = A("admin-temp-keys");
            if (!el) return;
            const entries = Object.values(CLOUD_TEMP_KEYS);
            const now = Date.now();
            el.innerHTML = entries.map(tk => {
                const isAct = tk.active !== false;
                const used = Number(tk.usedCount) || 0;
                const max = Number(tk.maxUses) || 70;
                const hrs = Number(tk.durationHours) || 24;
                const sessMap = (tk.sessions && typeof tk.sessions === "object") ? tk.sessions : {};
                const devIds = Array.isArray(tk.usedDevices) ? tk.usedDevices : Object.keys(sessMap);
                const sessList = devIds
                    .map(dId => sessMap[dId] || { deviceId: dId, userName: "", enteredAtMs: 0, expiresAtMs: 0, deviceHint: "web", revoked: false })
                    .sort((a, b) => (b.enteredAtMs || 0) - (a.enteredAtMs || 0));

                const activeSessCount = sessList.filter(s => !s.revoked && (!s.expiresAtMs || s.expiresAtMs > now)).length;

                const sessionsHtml = sessList.length ? `
                  <div class="pt-2 border-t border-white/10 space-y-1.5">
                    <div class="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Giriş Yapan Öğrenciler (${sessList.length} kayıt • ${activeSessCount} aktif)</span>
                    </div>
                    <div class="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                      ${sessList.map((s, idx) => {
                          const entryStr = s.enteredAtMs ? new Date(s.enteredAtMs).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
                          const remMs = s.expiresAtMs ? Math.max(0, s.expiresAtMs - now) : 0;
                          const isExp = s.expiresAtMs && remMs <= 0;
                          const isRev = s.revoked === true;
                          const remH = Math.floor(remMs / 3600000);
                          const remM = Math.floor((remMs % 3600000) / 60000);
                          const statusBadge = isRev
                              ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">Engellendi</span>`
                              : isExp
                                  ? `<span class="px-1.5 py-0.5 rounded bg-slate-500/20 text-slate-400 text-[10px]">Süresi Doldu</span>`
                                  : `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">Aktif (${remH}s ${remM}dk)</span>`;
                          return `
                          <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
                            <div class="min-w-0">
                              <div class="flex items-center gap-1.5">
                                <span class="text-slate-500 font-mono text-[10px]">#${sessList.length - idx}</span>
                                <b class="text-slate-100 truncate">${escapeHtml(s.userName || "İsim girilmedi")}</b>
                                ${statusBadge}
                              </div>
                              <div class="text-[10px] text-slate-400 mt-0.5">Giriş: ${escapeHtml(entryStr)} • ${escapeHtml(s.deviceHint || "web")} • <code class="text-slate-500">${escapeHtml(String(s.deviceId).slice(0, 10))}</code></div>
                            </div>
                            <button data-act="tk-dev-revoke" data-id="${escapeHtml(tk.id)}" data-dev="${escapeHtml(s.deviceId)}" class="px-2.5 py-1 rounded-lg text-[10px] font-semibold cursor-pointer shrink-0 ${isRev ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">
                              ${isRev ? "Aç" : "Kapat"}
                            </button>
                          </div>`;
                      }).join("")}
                    </div>
                  </div>` : `<div class="text-[11px] text-slate-500 pt-1">Bu anahtarla henüz giriş yapan öğrenci olmadı.</div>`;

                return `
                <div class="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <code class="text-sm font-bold text-purple-300">${escapeHtml(tk.codeLabel || "GEÇİCİ ANAHTAR")}</code>
                      <span class="px-2 py-0.5 rounded bg-white/10 text-slate-300">${used} / ${max} Kullanım • ${hrs} Saat</span>
                    </div>
                    <span class="px-2 py-0.5 rounded ${isAct ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">${isAct ? "Aktif" : "Devre Dışı"}</span>
                  </div>
                  ${tk.notInitialized ? "" : `
                  <div class="flex flex-wrap gap-2">
                    <button data-act="tk-toggle" data-id="${escapeHtml(tk.id)}" class="${BT}${isAct ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}">${isAct ? "Tümünü Devre Dışı Bırak" : "Aktifleştir"}</button>
                    <button data-act="tk-reset" data-id="${escapeHtml(tk.id)}" class="${BT}bg-white/10">Sayacı & Listeyi Sıfırla</button>
                    <button data-act="tk-del" data-id="${escapeHtml(tk.id)}" class="${BT}bg-white/10">Sil</button>
                  </div>`}
                  ${sessionsHtml}
                </div>`;
            }).join("");
        }

        function openAdmin() {
            buildAdmin();
            A("admin-root").classList.remove("hidden");
            adminOpen = true;
            renderAdminPresence();
        }
        function closeAdmin() {
            const r = A("admin-root");
            if (r) r.classList.add("hidden");
            adminOpen = false;
            history.replaceState(null, "", location.pathname + location.search);
        }

        // ---------------------------------------------------------------------
        // 15. BAŞLATMA VE TÜM OLAY DİNLEYİCİLERİ
        // ---------------------------------------------------------------------

        // =====================================================================
        // DERS ÇALIŞMA SAYACI & POMODORO (DYNAMIC ISLAND) LOGIC
        // =====================================================================
        let timerState = {
            running: false,
            mode: "pomodoro", // "pomodoro", "short", "long"
            workMin: 25,
            shortMin: 5,
            longMin: 15,
            secondsLeft: 25 * 60,
            timerInterval: null
        };

        function getModeTotalSeconds() {
            if (timerState.mode === "pomodoro") return timerState.workMin * 60;
            if (timerState.mode === "short") return timerState.shortMin * 60;
            return timerState.longMin * 60;
        }

        function formatTimerDisplay(sec) {
            const m = Math.floor(sec / 60);
            const s = sec % 60;
            return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        }

        function updateTimerUI() {
            const displayEl = document.getElementById("timer-display");
            const dotEl = document.getElementById("timer-dot");
            const actionBtn = document.getElementById("timer-action-btn");
            const modeLabel = document.getElementById("timer-mode-label");
            if (!displayEl) return;

            displayEl.textContent = formatTimerDisplay(timerState.secondsLeft);
            if (timerState.running) {
                dotEl.className = "w-2 h-2 rounded-full bg-emerald-400 animate-pulse";
                if (actionBtn) actionBtn.textContent = "Duraklat";
            } else {
                dotEl.className = "w-2 h-2 rounded-full bg-amber-400";
                if (actionBtn) actionBtn.textContent = timerState.secondsLeft < getModeTotalSeconds() ? "Devam Et" : "Başlat";
            }

            if (modeLabel) {
                modeLabel.textContent = timerState.mode === "pomodoro" ? "Çalışma" : (timerState.mode === "short" ? "Kısa Mola" : "Uzun Mola");
            }

            document.querySelectorAll(".timer-mode-tab").forEach(tab => {
                const active = tab.dataset.tmode === timerState.mode;
                tab.className = active
                    ? "timer-mode-tab py-1.5 px-2 rounded-lg font-semibold accent-soft cursor-pointer text-center"
                    : "timer-mode-tab py-1.5 px-2 rounded-lg font-semibold t-secondary hover:t-primary cursor-pointer text-center";
            });
        }

        function startStudyTimer() {
            if (timerState.running) {
                pauseStudyTimer();
                return;
            }
            timerState.running = true;
            updateTimerUI();
            clearInterval(timerState.timerInterval);
            timerState.timerInterval = setInterval(() => {
                if (timerState.secondsLeft > 0) {
                    timerState.secondsLeft--;
                    updateTimerUI();
                } else {
                    pauseStudyTimer();
                    showToast(timerState.mode === "pomodoro" ? "Süre bitti! Harika çalışma, şimdi mola verme vakti." : "Mola bitti! Derse geri dönme vakti.");
                }
            }, 1000);
        }

        function pauseStudyTimer() {
            timerState.running = false;
            clearInterval(timerState.timerInterval);
            updateTimerUI();
        }

        function resetStudyTimer(newMode = null) {
            pauseStudyTimer();
            if (newMode) timerState.mode = newMode;
            timerState.secondsLeft = getModeTotalSeconds();
            updateTimerUI();
        }

        // ===== WEB UI 18: Liquid Glass renk duyurusu =====
        const LG18_KEY = "ktu_webui18_liquid_colors_seen_v1";
        const lg17 = (() => {
            const layer = document.getElementById("lg17-layer");
            if (!layer) return { open() {}, maybe() {} };
            const card = document.getElementById("lg17-card");
            const tilt = document.getElementById("lg17-tilt");
            const BUSY = ["key-modal", "welcome-modal", "onboarding-modal", "tour-overlay", "screen-announcement-layer"];
            let unmount = null, opened = false, lastFocus = null, applying = false;
            let selectedColor = normalizeLiquidAccent(state.liquidAccent);
            const colorNames = { "#3291ff": "mavi", "#22d3ee": "turkuaz", "#34d399": "yeşil", "#a78bfa": "mor", "#f472b6": "pembe", "#fb923c": "turuncu", "#ef4444": "kırmızı", "#eab308": "sarı", "#6366f1": "indigo" };
            const noticeStorageKey = () => `${LG18_KEY}:${state.tempKeyHash || state.userName || "guest"}`;
            const seen = () => { try { return localStorage.getItem(noticeStorageKey()) === "1"; } catch (e) { console.warn("WEB UI 18 duyuru durumu okunamadı:", e); return false; } };
            const mark = () => { try { localStorage.setItem(noticeStorageKey(), "1"); } catch (e) { console.warn("WEB UI 18 duyuru durumu kaydedilemedi:", e); } };
            const busy = () => BUSY.some((id) => { const el = document.getElementById(id); return el && !el.classList.contains("hidden") && getComputedStyle(el).display !== "none"; });

            const stars = document.getElementById("lg17-stars");
            if (stars && !stars.children.length) {
                for (let i = 0; i < 30; i++) {
                    const s = document.createElement("i");
                    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${(1 + Math.random() * 2.2).toFixed(1)}px;--d:${(3 + Math.random() * 4).toFixed(1)}s;--w:${(Math.random() * 4).toFixed(1)}s`;
                    stars.appendChild(s);
                }
            }

            function mountSlide() {
                const slot = document.getElementById("lg17-slide");
                if (!slot) return;
                const mountFallback = () => {
                    slot.replaceChildren();
                    const button = document.createElement("button");
                    button.type = "button";
                    button.id = "lg17-try";
                    button.className = "accent-btn";
                    button.style.cssText = "padding:.9rem 1.6rem;border-radius:999px;font-weight:700";
                    button.textContent = "Kaydırıcı yüklenemedi · rengi uygula";
                    slot.appendChild(button);
                };
                if (window.__lg && typeof window.__lg.mountSlide === "function") {
                    try {
                        slot.innerHTML = "";
                        unmount = window.__lg.mountSlide(slot, {
                            label: "Kaydır, rengi uygula",
                            pending: "Renk uygulanıyor",
                            apply: () => apply(true)
                        });
                        return;
                    } catch (e) {
                        console.warn("WEB UI 18 renk kaydırıcısı başlatılamadı:", e);
                        mountFallback();
                    }
                } else mountFallback();
            }

            function apply(fromSlide) {
                if (applying) return;
                applying = true;
                state.pack = "liquid";
                state.liquidMode = document.documentElement.classList.contains("light") ? "light" : "dark";
                state.liquidAccent = selectedColor;
                saveState();
                applySettings();
                if (fromSlide) animateLiquidColorBurst(document.querySelector("#lg17-slide [role='slider']") || document.getElementById("lg17-try"), selectedColor);
                mark();
                close(true);
                showToast(`Liquid Glass ${colorNames[selectedColor] || "özel"} rengi uygulandı.`, true);
                applying = false;
            }

            function selectColor(value) {
                selectedColor = normalizeLiquidAccent(value);
                layer.style.setProperty("--c-brand", selectedColor);
                layer.style.setProperty("--c-brand-rgb", hexToRgbString(selectedColor));
                layer.style.setProperty("--c-brand2", mixHex(selectedColor, "#ffffff", 0.42));
                const input = document.getElementById("lg18-color-input");
                if (input) { input.value = selectedColor; syncLiquidColorPicker(input); }
                document.querySelectorAll("[data-lg18-accent]").forEach((button) => {
                    const active = normalizeLiquidAccent(button.dataset.lg18Accent) === selectedColor;
                    button.setAttribute("aria-pressed", String(active));
                });
                const status = document.getElementById("lg18-color-status");
                if (status) status.textContent = `Seçili renk: ${colorNames[selectedColor] || "özel renk"}`;
            }

            function onKey(e) {
                if (e.key === "Escape") { e.preventDefault(); close(); return; }
                if (e.key !== "Tab") return;
                const f = [...layer.querySelectorAll('button,[role="slider"],a[href]')].filter((x) => x.offsetParent !== null);
                if (!f.length) return;
                const first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }

            const onMove = (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                card.style.setProperty("--px", (x * 100).toFixed(1) + "%");
                card.style.setProperty("--py", (y * 100).toFixed(1) + "%");
                if (!matchMedia("(pointer:fine)").matches) return;
                tilt.style.transform = `rotateY(${((x - .5) * 7).toFixed(2)}deg) rotateX(${((.5 - y) * 6).toFixed(2)}deg)`;
            };
            const onLeave = () => { tilt.style.transform = ""; };

            function open(manual) {
                if (opened) return;
                opened = true;
                lastFocus = document.activeElement;
                layer.classList.remove("closing");
                layer.classList.add("open");
                document.body.style.overflow = "hidden";
                selectColor(state.liquidAccent);
                // animasyonları baştan oynat
                card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
                layer.querySelectorAll(".lg17-title .w,.lg17-tiles li").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
                mountSlide();
                document.addEventListener("keydown", onKey);
                card.addEventListener("pointermove", onMove);
                card.addEventListener("pointerleave", onLeave);
                setTimeout(() => (layer.querySelector('[role="slider"]') || document.getElementById("lg18-color-input") || card).focus?.({ preventScroll: true }), 700);
            }

            function close(applied) {
                if (!opened) return;
                opened = false;
                mark();
                layer.classList.add("closing");
                document.removeEventListener("keydown", onKey);
                card.removeEventListener("pointermove", onMove);
                card.removeEventListener("pointerleave", onLeave);
                setTimeout(() => {
                    layer.classList.remove("open", "closing");
                    document.body.style.overflow = "";
                    if (unmount) { try { unmount(); } catch (e) {} unmount = null; }
                    try { lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); } catch (e) {}
                }, applied ? 650 : 520);
            }

            document.getElementById("lg17-x").addEventListener("click", () => close());
            document.getElementById("lg17-later").addEventListener("click", () => close());
            layer.addEventListener("pointerdown", (e) => { if (!card.contains(e.target)) close(); });
            layer.addEventListener("click", (e) => {
                const swatch = e.target.closest("[data-lg18-accent]");
                if (swatch) selectColor(swatch.dataset.lg18Accent);
                if (e.target.closest("#lg17-try")) apply(true);
            });
            document.getElementById("lg18-color-input").addEventListener("input", (e) => selectColor(e.target.value));

            // Otomatik gösterim: daha önce görmemiş her kullanıcıya, kullanılan temadan bağımsız.
            function maybe() {
                if (opened || seen()) return;
                if (busy()) { setTimeout(maybe, 1800); return; }
                open(false);
            }
            return { open: () => open(true), maybe };
        })();
        document.addEventListener("click", (e) => { if (e.target.closest("[data-lg18-open]")) { e.preventDefault(); document.getElementById("close-settings-btn")?.click?.(); lg17.open(); } });
        setTimeout(() => lg17.maybe(), 2200);
        // Sürüm etiketi: version.txt dosyasını release-please her sürümde kendisi günceller.
        let appVersion = "";
        const versionTicker = document.getElementById("lg-band-track");
        const paintVersion = () => {
            if (!appVersion) return;
            document.querySelectorAll("[data-app-version]").forEach((el) => { el.textContent = appVersion; });
            versionTicker?.querySelectorAll("span").forEach((item) => {
                if (/^WEB UI \d+$/.test(item.textContent.trim())) item.textContent = appVersion;
            });
        };
        if (versionTicker) new MutationObserver(paintVersion).observe(versionTicker, { childList: true, subtree: true });
        fetch("./version.txt", { cache: "no-store" })
            .then((response) => response.ok ? response.text() : Promise.reject(new Error(`HTTP ${response.status}`)))
            .then((text) => {
                if (!/^\d+\.\d+\.\d+$/.test(text.trim())) return;
                appVersion = `v${text.trim()}`;
                document.title = `${document.title} | ${appVersion}`;
                paintVersion();
            })
            .catch((error) => console.warn("Sürüm bilgisi okunamadı:", error));

        // Rehber turu: vurgu halkası, animasyonlu (kayan) hedefleri takip etsin
        setInterval(() => {
            const o = document.getElementById("tour-overlay");
            if (o && !o.classList.contains("hidden")) window.dispatchEvent(new Event("scroll"));
        }, 140);

        // DOMContentLoaded içine eklenecek olaylar
        document.addEventListener("DOMContentLoaded", () => {
            const mainBtn = document.getElementById("timer-main-btn");
            const expandBtn = document.getElementById("timer-expand-toggle");
            const popover = document.getElementById("timer-expanded-popover");
            const popClose = document.getElementById("timer-popover-close");
            const actionBtn = document.getElementById("timer-action-btn");
            const resetBtn = document.getElementById("timer-reset-btn");
            const chevron = document.getElementById("timer-chevron");

            if (mainBtn) {
                mainBtn.addEventListener("click", () => {
                    startStudyTimer();
                });
            }

            if (expandBtn && popover) {
                expandBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const hidden = popover.classList.toggle("hidden");
                    chevron.style.transform = hidden ? "rotate(0deg)" : "rotate(180deg)";
                });
            }

            if (popClose) {
                popClose.addEventListener("click", () => {
                    popover.classList.add("hidden");
                    chevron.style.transform = "rotate(0deg)";
                });
            }

            if (actionBtn) {
                actionBtn.addEventListener("click", () => {
                    startStudyTimer();
                });
            }

            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    resetStudyTimer();
                    showToast("Sayaç başa alındı.");
                });
            }

            document.querySelectorAll(".timer-mode-tab").forEach(tab => {
                tab.addEventListener("click", () => {
                    const m = tab.dataset.tmode;
                    resetStudyTimer(m);
                });
            });

            ["work", "short", "long"].forEach(type => {
                const input = document.getElementById(`setting-${type}-min`);
                if (input) {
                    input.addEventListener("change", () => {
                        const val = Math.max(1, parseInt(input.value, 10) || (type === "work" ? 25 : (type === "short" ? 5 : 15)));
                        input.value = val;
                        if (type === "work") timerState.workMin = val;
                        if (type === "short") timerState.shortMin = val;
                        if (type === "long") timerState.longMin = val;
                        if (timerState.mode === (type === "work" ? "pomodoro" : (type === "short" ? "short" : "long"))) {
                            resetStudyTimer(timerState.mode);
                        }
                    });
                }
            });

            updateTimerUI();
        });

        document.addEventListener("DOMContentLoaded", () => {
            loadState();
            if (state.authorized && !licenseVerified) contentLoading = true;
            syncPublishedWeeks();
            refreshAllViews();
            updateDynamicGreeting();
            setInterval(updateDynamicGreeting, 15 * 60 * 1000);
            initCursorAndMagnetic();
            startCloudSync();
            const restored = restoreStoredLicense();
            void restored.then(() => { maybeShowGoogleLinkPrompt(); return enterInvite(); });
            window.addEventListener("hashchange", () => { void restored.then(enterInvite); });
            void licenseAuthReady.then(() => {
                if (!licenseAuth) return;
                onAuthStateChanged(licenseAuth, (user) => {
                    if (!user || demoMode || state.demoMode) {
                        stopGoogleProgressSync();
                    }
                }, (error) => {
                    console.error("Google ilerleme oturumu izlenemedi:", error);
                });
            }).catch((error) => {
                console.error("Google ilerleme eşitlemesi başlatılamadı:", error);
            });
            if (location.hash === "#admin") openAdmin();
            window.addEventListener("hashchange", () => { if (location.hash === "#admin") openAdmin(); });

            const keyModal = document.getElementById("key-modal");
            const welcomeModal = document.getElementById("welcome-modal");
            const googleLinkPrompt = document.getElementById("google-link-prompt");
            let googleLinkPromptRetry = null;

            function hideGoogleLinkPrompt() {
                if (!googleLinkPrompt) return;
                googleLinkPrompt.classList.add("hidden");
                googleLinkPrompt.classList.remove("flex");
            }

            function maybeShowGoogleLinkPrompt() {
                if (!googleLinkPrompt || !state.authorized || !licenseVerified ||
                    demoMode || state.demoMode || state.isTempLicense || state.googleLinked ||
                    state.googleLinkPromptDismissed) return;
                const blockingModalOpen = [welcomeModal, keyModal, document.getElementById("onboarding-modal"), document.getElementById("tour-overlay"), document.getElementById("screen-announcement-layer")]
                    .some((modal) => modal && !modal.classList.contains("hidden"));
                if (blockingModalOpen) {
                    if (!googleLinkPromptRetry) {
                        googleLinkPromptRetry = setTimeout(() => {
                            googleLinkPromptRetry = null;
                            maybeShowGoogleLinkPrompt();
                        }, 700);
                    }
                    return;
                }
                googleLinkPrompt.classList.remove("hidden");
                googleLinkPrompt.classList.add("flex");
            }

            function openWelcomeIfNeeded() {
                if (state.authorized && !state.userName) {
                    welcomeModal.classList.remove("hidden");
                    welcomeModal.classList.add("flex");
                    setTimeout(() => document.getElementById("user-name-input").focus(), 100);
                }
            }

            // WEB UI 14: Kısa ilk giriş turu — üst menü, ilerleme, favoriler ve notlar.
            const ONBOARDING_DONE_KEY = "ktu_webui_14_short_onboarding_done";
            const onboardingModal = document.getElementById("onboarding-modal");
            const tourOverlay = document.getElementById("tour-overlay");
            const tourDim = document.getElementById("tour-dim");
            const tourOutline = document.getElementById("tour-outline");
            const tourTip = document.getElementById("tour-tip");
            let onboardingAfterFinish = null;
            let onboardingTourIndex = 0;
            const onboardingTourSteps = [
                { id: "search-btn", title: "Arama kutusu", description: "Dersleri, sınavları ve notlarını hızlıca bul. Ctrl + K kısayoluyla da aramayı açabilirsin." },
                { id: "notif-btn", title: "Bildirimler", description: "Sitedeki yenilikleri ve önemli duyuruları buradan takip edebilirsin." },
                { id: "focus-mode-btn", title: "Odak modu", description: "Dikkatini dağıtan alanları azaltıp çalışma alanına odaklanmanı sağlar." },
                { id: "open-settings-btn", title: "Özelleştirme", description: "Görünümü ve çalışma tercihlerini buradan kendine göre düzenleyebilirsin." },
                { id: "quick-theme-btn", title: "Tema tuşu", description: "Açık ve koyu tema arasında tek dokunuşla geçiş yapabilirsin." },
                { id: "notes-fab", title: "Notlarım", description: "Kişisel notlarını buradan açabilir, düzenleyebilir ve otomatik kaydedebilirsin." },
                { id: "favorites-section", title: "Favoriler", description: "Ders kartlarındaki yıldız simgesiyle konuları favorilerine ekleyip sonra kolayca bulabilirsin." },
                { id: "progress-dashboard", title: "İlerlemeler", description: "Tamamladığın konuları ve çalışma ilerlemeni bu alandan takip edebilirsin." }
            ];

            function onboardingDone() {
                try { return localStorage.getItem(ONBOARDING_DONE_KEY) === "true"; } catch (e) { return false; }
            }

            function updateOnboardingGreeting() {
                const name = String(state.userName || "").trim();
                const greeting = document.getElementById("onboarding-finish-greeting");
                const copy = document.getElementById("onboarding-finish-copy");
                if (greeting) greeting.textContent = name ? `Aramıza hoş geldin, ${name}!` : "Aramıza hoş geldin!";
                if (copy) copy.textContent = name
                    ? `${name}, çalışma alanın hazır. Güzel çalışmalar ve bol başarılar!`
                    : "Çalışma alanın hazır. Güzel çalışmalar ve bol başarılar!";
            }

            function showOnboardingPanel(panel) {
                onboardingModal.querySelectorAll("[data-onboard-panel]").forEach((el) => {
                    const active = el.dataset.onboardPanel === panel;
                    el.classList.toggle("hidden", !active);
                    if (active) {
                        el.classList.remove("onboarding-panel-enter");
                        void el.offsetWidth;
                        el.classList.add("onboarding-panel-enter");
                    }
                });
                if (panel === "ready") updateOnboardingGreeting();
                onboardingModal.classList.remove("hidden");
                onboardingModal.classList.add("flex");
                const stepLabel = document.getElementById("onboarding-step-label");
                if (stepLabel) stepLabel.textContent = "Tanıtım tamamlandı · Aramıza hoş geldin";
            }

            function applyOnboardingPack(pack) {
                state.pack = pack;
                state.theme = PACKS[pack]?.light ? "light" : "dark";
                saveState();
                applySettings();
                document.querySelectorAll("[data-onboarding-pack]").forEach((btn) => {
                    const active = btn.dataset.onboardingPack === pack;
                    btn.classList.toggle("selected", active);
                    btn.setAttribute("aria-pressed", String(active));
                });
            }

            function getTourTarget(step) {
                let el = document.getElementById(step.id);
                const visible = (node) => {
                    if (!node) return false;
                    const rect = node.getBoundingClientRect();
                    return rect.width > 0 && rect.height > 0 && getComputedStyle(node).visibility !== "hidden";
                };
                if (!visible(el) && step.fallback) el = document.getElementById(step.fallback);
                return visible(el) ? el : null;
            }

            function positionTourTarget() {
                const step = onboardingTourSteps[onboardingTourIndex];
                if (!step) return;
                const target = getTourTarget(step);
                if (!target) return;
                const rect = target.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const radius = Math.max(rect.width, rect.height) / 2 + 34;
                tourDim.style.setProperty("--spot-x", `${cx}px`);
                tourDim.style.setProperty("--spot-y", `${cy}px`);
                tourDim.style.setProperty("--spot-r", `${radius}px`);
                tourOutline.style.left = `${rect.left - 7}px`;
                tourOutline.style.top = `${rect.top - 7}px`;
                tourOutline.style.width = `${rect.width + 14}px`;
                tourOutline.style.height = `${rect.height + 14}px`;
                const tipHeight = tourTip.offsetHeight || 185;
                const below = rect.bottom + 18;
                if (below + tipHeight < window.innerHeight - 14) {
                    tourTip.style.top = `${below}px`;
                    tourTip.style.bottom = "auto";
                } else {
                    tourTip.style.top = "auto";
                    tourTip.style.bottom = `${Math.max(14, window.innerHeight - rect.top + 18)}px`;
                }
            }

            function renderOnboardingTourStep() {
                if (onboardingTourIndex >= onboardingTourSteps.length) {
                    tourOverlay.classList.add("hidden");
                    showOnboardingPanel("ready");
                    return;
                }
                const step = onboardingTourSteps[onboardingTourIndex];
                const target = getTourTarget(step);
                if (!target) {
                    onboardingTourIndex++;
                    renderOnboardingTourStep();
                    return;
                }
                target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
                document.getElementById("tour-count").textContent = `Adım ${onboardingTourIndex + 1} / ${onboardingTourSteps.length}`;
                document.getElementById("tour-title").textContent = step.title;
                document.getElementById("tour-description").textContent = step.description;
                document.getElementById("tour-prev-btn").classList.toggle("invisible", onboardingTourIndex === 0);
                document.getElementById("tour-next-label").textContent = onboardingTourIndex === onboardingTourSteps.length - 1 ? "Tamamla" : "Sonraki";
                tourTip.classList.remove("tour-tip-enter");
                void tourTip.offsetWidth;
                tourTip.classList.add("tour-tip-enter");
                requestAnimationFrame(() => requestAnimationFrame(positionTourTarget));
            }

            function startOnboardingTour() {
                onboardingModal.classList.add("hidden");
                onboardingModal.classList.remove("flex");
                tourOverlay.classList.remove("hidden");
                onboardingTourIndex = 0;
                renderOnboardingTourStep();
            }

            function finishOnboarding() {
                try { localStorage.setItem(ONBOARDING_DONE_KEY, "true"); } catch (e) {}
                tourOverlay.classList.add("hidden");
                onboardingModal.classList.add("hidden");
                onboardingModal.classList.remove("flex");
                const callback = onboardingAfterFinish;
                onboardingAfterFinish = null;
                // Tanıtım bittiğinde kullanıcıyı ana sayfanın en üstüne getir.
                window.scrollTo({ top: 0, behavior: "smooth" });
                if (typeof callback === "function") callback();
            }

            function maybeStartOnboarding(afterFinish) {
                if (onboardingDone()) {
                    if (typeof afterFinish === "function") afterFinish();
                    return;
                }
                onboardingAfterFinish = typeof afterFinish === "function" ? afterFinish : null;
                startOnboardingTour();
            }

            function continueAfterEntry() {
                // Lisans başarıyla doğrulandıktan sonra isim sorulur; rehber isim kaydedilince başlar.
                if (state.authorized && !state.userName) {
                    openWelcomeIfNeeded();
                    return;
                }
                maybeStartOnboarding(() => {
                    if (state.authorized) {
                        setTimeout(showNextScreenAnnouncement, 1200);
                        setTimeout(maybeShowGoogleLinkPrompt, 1800);
                    }
                });
            }

            async function signInWithGoogleForLicense() {
                const buttons = [
                    document.getElementById("google-signin-btn"),
                    document.getElementById("link-license-google-btn"),
                    document.getElementById("google-link-prompt-action")
                ].filter(Boolean);
                buttons.forEach((button) => {
                    button.disabled = true;
                    button.setAttribute("aria-busy", "true");
                });

                try {
                    if (!licenseAuth) {
                        showToast("Google giriş servisi başlatılamadı.", true);
                        return;
                    }
                    if (!licenseAuthInitialized) {
                        await licenseAuthReady;
                    }
                    let user = licenseAuth.currentUser;
                    if (!user) {
                        const credential = await signInWithPopup(licenseAuth, new GoogleAuthProvider());
                        user = credential.user;
                    }
                    if (!user) {
                        showToast("Google hesabı doğrulanamadı.", true);
                        return;
                    }
                    let storedLicenseHash = "";
                    try { storedLicenseHash = localStorage.getItem(KEYHASH_KEY) || ""; } catch (e) {}
                    const result = await requestContentApi({
                        accountLookup: true,
                        deviceId: getDeviceId(),
                        ...(storedLicenseHash ? { licenseHash: storedLicenseHash } : {})
                    });
                    if (!result.ok) {
                        if (result.status === 404) {
                            const keyModalOpen = keyModal && !keyModal.classList.contains("hidden");
                            showToast(
                                keyModalOpen
                                    ? "Google ile giriş yapıldı ancak bu hesaba bağlı lisans bulunamadı. Lisans anahtarını yukarıdaki alandan etkinleştirerek hesabına bağlayabilirsin."
                                    : (result.message || "Bu Google hesabına veya cihaza bağlı etkin bir lisans bulunamadı."),
                                true,
                                6000
                            );
                        } else {
                            showToast(result.message || "Google hesabındaki lisans doğrulanamadı.", true);
                        }
                        return;
                    }

                    state.authorized = true;
                    state.guestMode = false;
                    storedLicenseVerificationId++;
                    updateLicenseStateFromApi(result);
                    if (!applyCourseContent(result.content)) {
                        rejectStoredLicense("Google hesabındaki lisans içeriği yüklenemedi.", false);
                        return;
                    }
                    licenseVerified = true;
                    document.body.classList.remove("content-locked");
                    keyModal.classList.add("hidden");
                    keyModal.classList.remove("flex");
                    hideGoogleLinkPrompt();
                    saveState();
                    void synchronizeGoogleProgress(user);
                    watchLicense();
                    syncUserName(state.userName);
                    refreshAllViews();
                    showToast("Lisansın Google hesabına bağlandı.");
                    continueAfterEntry();
                } catch (error) {
                    if (error && (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request")) return;
                    console.error("Google lisans girişi başarısız:", error);
                    if (error && error.code === "auth/popup-blocked") {
                        showToast("Açılır pencere engellendi. Tarayıcında açılır pencerelere izin verip tekrar dene.", true, 5000);
                    } else {
                        showToast("Google ile giriş tamamlanamadı. Tekrar deneyin.", true);
                    }
                } finally {
                    buttons.forEach((button) => {
                        button.disabled = false;
                        button.removeAttribute("aria-busy");
                    });
                }
            }

            const dismissGoogleLinkPrompt = () => {
                hideGoogleLinkPrompt();
                state.googleLinkPromptDismissed = true;
                saveState();
            };
            document.getElementById("google-link-prompt-close").addEventListener("click", dismissGoogleLinkPrompt);
            document.getElementById("google-link-prompt-later").addEventListener("click", dismissGoogleLinkPrompt);
            document.getElementById("google-link-prompt-action").addEventListener("click", signInWithGoogleForLicense);

            window.addEventListener("resize", () => {
                if (!tourOverlay.classList.contains("hidden")) positionTourTarget();
            }, { passive: true });
            window.addEventListener("scroll", () => {
                if (!tourOverlay.classList.contains("hidden")) positionTourTarget();
            }, { passive: true });

            document.getElementById("tour-skip-btn").addEventListener("click", () => {
                tourOverlay.classList.add("hidden");
                showOnboardingPanel("ready");
            });
            document.getElementById("tour-prev-btn").addEventListener("click", () => {
                if (onboardingTourIndex > 0) {
                    onboardingTourIndex--;
                    renderOnboardingTourStep();
                }
            });
            document.getElementById("tour-next-btn").addEventListener("click", () => {
                onboardingTourIndex++;
                renderOnboardingTourStep();
            });
            document.getElementById("onboarding-ready-btn").addEventListener("click", finishOnboarding);
            document.getElementById("onboarding-theme-btn").addEventListener("click", () => { finishOnboarding(); openThemeCreator(); });

            checkTempLicenseExpiry(false);
            if (state.authorized || (state.guestMode && !location.hash.startsWith("#sinav/"))) {
                document.body.classList.remove("content-locked");
                keyModal.classList.add("hidden");
                keyModal.classList.remove("flex");
                continueAfterEntry();
            }

            // Yalnızca görünür sayaçlar duraklatılır. Lisans süresi kontrolleri
            // sekme arka plandayken de ayrı aralıkta çalışmaya devam eder.
            startExamVisualTimers();
            setInterval(() => {
                if (state.authorized && state.isTempLicense) {
                    if (!checkTempLicenseExpiry(true)) {
                        updateLicenseUI();
                    }
                }
            }, 1000);
            setInterval(() => {
                if (adminOpen) {
                    renderAdminTempKeys();
                    renderAdminRateLimits();
                }
            }, 15000);

            if (window.location.hash === "#sinav-takvimi") {
                switchPageView("exams");
            } else if (window.location.hash === "#sinava-hazirlik") {
                switchPageView("prep");
            }

            // Sayfa Geçiş Butonları (Ana Sayfa <-> Sınav Takvimi)
            document.getElementById("nav-exams-btn").addEventListener("click", () => switchPageView("exams"));
            document.getElementById("mobile-tab-exams").addEventListener("click", () => switchPageView("exams"));
            document.getElementById("mobile-tab-home").addEventListener("click", () => switchPageView("home"));
            document.getElementById("home-open-exams-btn").addEventListener("click", () => switchPageView("exams"));
            document.getElementById("back-to-home-btn").addEventListener("click", () => switchPageView("home"));
            document.getElementById("final-prep-fab").addEventListener("click", () => switchPageView("prep"));
            document.getElementById("prep-back-home").addEventListener("click", () => switchPageView("home"));
            document.getElementById("prep-guest-unlock").addEventListener("click", () => openLicenseModal(true));
            document.getElementById("prep-mode-tabs").addEventListener("click", (e) => {
                const b = e.target.closest("[data-prep-mode]");
                if (b) switchFinalPrepMode(b.dataset.prepMode);
            });
            document.getElementById("prep-task-list").addEventListener("click", (e) => {
                const b = e.target.closest("[data-prep-task]");
                if (b) selectFinalPrepTask(Number(b.dataset.prepTask));
            });
            document.getElementById("prep-code-editor").addEventListener("input", (e) => {
                const task = FINAL_PREP_TASKS[finalPrepUi.taskIndex];
                if (!task) return;
                finalPrepState.drafts[task.id] = e.target.value;
                saveFinalPrepState();
            });
            document.getElementById("prep-task-hint-btn").addEventListener("click", () => document.getElementById("prep-task-hint").classList.toggle("hidden"));
            document.getElementById("prep-task-solution-btn").addEventListener("click", () => {
                const task = FINAL_PREP_TASKS[finalPrepUi.taskIndex];
                document.getElementById("prep-code-editor").value = task.solution;
                finalPrepState.drafts[task.id] = task.solution; saveFinalPrepState();
            });
            document.getElementById("prep-task-download-btn").addEventListener("click", () => {
                const task = FINAL_PREP_TASKS[finalPrepUi.taskIndex];
                downloadCode(document.getElementById("prep-code-editor").value, `final-gorev-${finalPrepUi.taskIndex + 1}`);
            });
            document.getElementById("prep-task-check-btn").addEventListener("click", checkFinalPrepTask);
            document.getElementById("prep-test-filters").addEventListener("click", (e) => {
                const b = e.target.closest("[data-prep-filter]");
                if (!b) return;
                finalPrepUi.filter = b.dataset.prepFilter;
                renderFinalPrepTest();
            });
            document.getElementById("prep-quiz-container").addEventListener("click", (e) => {
                const b = e.target.closest("[data-prep-q][data-prep-opt]");
                if (!b) return;
                const q = FINAL_PREP_QUESTIONS.find((x) => x.id === b.dataset.prepQ);
                if (!q || finalPrepState.answers[q.id] !== undefined) return;
                finalPrepState.answers[q.id] = Number(b.dataset.prepOpt);
                saveFinalPrepState();
                renderFinalPrepTest();
            });
            document.getElementById("prep-test-reset-btn").addEventListener("click", () => {
                if (!confirm("53 sorunun tüm yanıtları ve test skorun sıfırlansın mı?")) return;
                finalPrepState.answers = {};
                finalPrepState.answersResetAt = Date.now();
                saveFinalPrepState();
                renderFinalPrepTest();
            });

            document.getElementById("brand-home-link").addEventListener("click", (e) => {
                e.preventDefault();
                switchPageView("home");
            });

            document.querySelectorAll(".nav-home-link").forEach(link => {
                link.addEventListener("click", (e) => {
                    e.preventDefault();
                    switchPageView("home", link.dataset.homeScroll);
                });
            });

            // Sınav Takvimi Tür & Durum Filtre Butonları
            document.querySelectorAll(".exam-type-filter-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    currentExamTypeFilter = btn.dataset.type;
                    document.querySelectorAll(".exam-type-filter-btn").forEach(b => {
                        const active = b.dataset.type === currentExamTypeFilter;
                        b.className = active
                            ? "exam-type-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold accent-soft cursor-pointer"
                            : "exam-type-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 t-secondary cursor-pointer";
                    });
                    renderExamSchedulePage();
                });
            });

            document.querySelectorAll(".exam-filter-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    currentExamFilter = btn.dataset.filter;
                    document.querySelectorAll(".exam-filter-btn").forEach(b => {
                        const active = b.dataset.filter === currentExamFilter;
                        b.className = active
                            ? "exam-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold accent-soft cursor-pointer"
                            : "exam-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 t-secondary cursor-pointer";
                    });
                    renderExamSchedulePage();
                });
            });

            // Bildirim Merkezi Aç / Kapat & Tümünü Okundu İşaretle
            const notifPopover = document.getElementById("notif-popover");
            const notifBackdrop = document.getElementById("notif-backdrop");
            const toggleNotif = (forceClose = false) => {
                const shouldOpen = forceClose ? false : notifPopover.classList.contains("hidden");
                notifPopover.classList.toggle("hidden", !shouldOpen);
                notifBackdrop.classList.toggle("hidden", !shouldOpen);
            };

            document.getElementById("screen-announcement-close").addEventListener("click", dismissScreenAnnouncement);
            document.getElementById("screen-announcement-dismiss").addEventListener("click", dismissScreenAnnouncement);
            document.getElementById("screen-announcement-layer").addEventListener("click", (e) => { if (e.target.id === "screen-announcement-layer") dismissScreenAnnouncement(); });
            document.getElementById("screen-announcement-action").addEventListener("click", (e) => {
                const href = e.currentTarget.getAttribute("href");
                if (href === "#tema-olustur") { e.preventDefault(); dismissScreenAnnouncement(); openThemeCreator(); }
                else if (href && href.startsWith("#")) { e.preventDefault(); dismissScreenAnnouncement(); document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
                else if (href) dismissScreenAnnouncement();
            });
            document.getElementById("notif-btn").addEventListener("click", () => toggleNotif(false));
            document.getElementById("close-notif-btn").addEventListener("click", () => toggleNotif(true));
            notifBackdrop.addEventListener("click", () => toggleNotif(true));
            document.getElementById("mark-all-read-btn").addEventListener("click", () => {
                SITE_NOTIFICATIONS.forEach(n => {
                    if (!state.readNotifications.includes(n.id)) state.readNotifications.push(n.id);
                });
                saveState();
                renderNotifications();
                showToast("Tüm bildirimler okundu olarak işaretlendi.");
            });

            // Misafir Girişi & Kapatma Butonları
            document.getElementById("guest-login-btn").addEventListener("click", () => {
                closeLicenseModalToGuest();
                continueAfterEntry();
            });

            document.getElementById("close-key-modal-btn").addEventListener("click", () => {
                if (state.guestMode || demoMode) {
                    keyModal.classList.add("hidden");
                    keyModal.classList.remove("flex");
                }
            });

            // Tüm "Lisans Anahtarını Aktifleştir" tetikleyicileri
            document.addEventListener("click", (e) => {
                const trigger = e.target.closest(".open-license-trigger");
                if (trigger) {
                    openLicenseModal(true);
                }
            });

            document.getElementById("nav-license-badge").addEventListener("click", () => {
                if (!state.authorized) openLicenseModal(true);
            });

            document.getElementById("banner-activate-btn").addEventListener("click", () => {
                openLicenseModal(true);
            });

            document.getElementById("drawer-activate-btn").addEventListener("click", () => {
                document.getElementById("settings-backdrop").classList.add("hidden");
                document.getElementById("settings-drawer").classList.add("translate-x-full");
                openLicenseModal(true);
            });
            document.getElementById("google-signin-btn").addEventListener("click", signInWithGoogleForLicense);
            document.getElementById("link-license-google-btn").addEventListener("click", signInWithGoogleForLicense);

            // Güvenlik Anahtarı Formu
            const keyForm = document.getElementById("key-form");
            const keyInput = document.getElementById("access-key-input");
            const keyErrorBox = document.getElementById("key-error-box");
            const keySubmitBtn = document.getElementById("key-submit-btn");
            const keyBtnText = document.getElementById("key-btn-text");
            const keySpinner = document.getElementById("key-spinner");
            const keyCard = document.getElementById("key-card");

            keyForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                keyErrorBox.classList.add("hidden");
                keySubmitBtn.disabled = true;
                keyBtnText.textContent = "Doğrulanıyor...";
                keySpinner.classList.remove("hidden");

                const res = await verifyAndConsumeKey(keyInput.value);

                keySubmitBtn.disabled = false;
                keyBtnText.textContent = "Anahtarı Doğrula ve Kilidi Aç";
                keySpinner.classList.add("hidden");

                if (!res.ok) {
                    keyErrorBox.textContent = res.message;
                    keyErrorBox.classList.remove("hidden");
                    keyCard.classList.remove("animate-shake");
                    void keyCard.offsetWidth;
                    keyCard.classList.add("animate-shake");
                    return;
                }

                state.authorized = true;
                state.guestMode = false;
                storedLicenseVerificationId++;
                licenseVerified = true;
                updateLicenseStateFromApi(res);
                if (!applyCourseContent(res.content)) {
                    rejectStoredLicense("Ders içerikleri yüklenemedi; lütfen daha sonra tekrar dene.", true);
                    keyErrorBox.textContent = "Lisans doğrulandı ancak ders içerikleri yüklenemedi.";
                    keyErrorBox.classList.remove("hidden");
                    return;
                }
                if (!res.isDemo && !res.isTemp) state.googleLinkPromptDismissed = false;
                saveState();
                if (!res.isDemo && licenseAuth?.currentUser) {
                    void synchronizeGoogleProgress(licenseAuth.currentUser);
                }
                keyInput.value = "";
                watchLicense();
                document.body.classList.remove("content-locked");
                keyModal.classList.add("hidden");
                keyModal.classList.remove("flex");
                refreshAllViews();
                showToast(res.isDemo
                    ? "Deneme modu açıldı. İlk ders, kod görevleri ve testler kullanılabilir."
                    : res.isTemp
                        ? `Geçici Lisans aktif! (${res.durationHours} saat boyunca erişimin açık)`
                        : "Lisans aktifleştirildi! Tüm ders notları açıldı.", true);
                continueAfterEntry();
            });

            // İsim Girme Formu
            document.getElementById("welcome-form").addEventListener("submit", (e) => {
                e.preventDefault();
                const name = formatUserName(document.getElementById("user-name-input").value);
                if (!name) return;
                state.userName = name;
                saveState();
                syncUserName(name);
                welcomeModal.classList.add("hidden");
                welcomeModal.classList.remove("flex");
                refreshAllViews();
                continueAfterEntry();
            });

            // Rehber Akordeon
            const guideContent = document.getElementById("guide-content");
            const guideChevron = document.getElementById("guide-chevron");
            document.getElementById("guide-toggle-btn").addEventListener("click", () => {
                guideContent.classList.toggle("hidden");
                guideChevron.classList.toggle("rotate-180");
            });

            // Özelleştirme Çekmecesi
            const drawer = document.getElementById("settings-drawer");
            const backdrop = document.getElementById("settings-backdrop");
            const openSettings = () => {
                backdrop.classList.remove("hidden");
                drawer.classList.remove("translate-x-full");
            };
            const closeSettings = () => {
                backdrop.classList.add("hidden");
                drawer.classList.add("translate-x-full");
            };
            document.getElementById("open-settings-btn").addEventListener("click", openSettings);
            document.getElementById("close-settings-btn").addEventListener("click", closeSettings);
            backdrop.addEventListener("click", closeSettings);

            // WEB UI 14: Ana sayfa düzeni
            const HOME_LAYOUT_ITEMS = [
                { id: "hero-section", label: "Karşılama alanı", fixed: true },
                { id: "progress-dashboard", label: "İlerleme özeti" },
                { id: "favorites-section", label: "Favorilerim" },
                { id: "home-exam-countdown-card", label: "Sınav geri sayımı" },
                { id: "guide-section", label: "Kullanım rehberi" },
                { id: "lessons-section", label: "Ders notları", fixed: true },
                { id: "practice-section", label: "Kod pratiği" },
                { id: "quiz-section", label: "Test alanı" }
            ];
            const homePage = document.getElementById("home-page-view");
            function normalizeHomeOrder() {
                const current = Array.isArray(state.homepageOrder) ? state.homepageOrder : [];
                state.homepageOrder = [...new Set([...current.filter(id => HOME_LAYOUT_ITEMS.some(item => item.id === id)), ...HOME_LAYOUT_ITEMS.map(item => item.id)])];
                state.homepageHidden = Array.isArray(state.homepageHidden) ? state.homepageHidden.filter(id => HOME_LAYOUT_ITEMS.some(item => item.id === id) && !HOME_LAYOUT_ITEMS.find(item => item.id === id)?.fixed) : [];
            }
            function applyHomepageLayout() {
                normalizeHomeOrder();
                state.homepageOrder.forEach(id => {
                    const section = document.getElementById(id);
                    if (!section || !homePage.contains(section)) return;
                    section.classList.toggle("home-layout-hidden", state.homepageHidden.includes(id));
                    homePage.appendChild(section);
                });
            }
            function renderHomepageLayoutSettings() {
                const host = document.getElementById("homepage-layout-list");
                if (!host) return;
                normalizeHomeOrder();
                host.innerHTML = state.homepageOrder.map((id, index) => {
                    const item = HOME_LAYOUT_ITEMS.find(x => x.id === id);
                    if (!item) return "";
                    const hidden = state.homepageHidden.includes(id);
                    return `<div class="layout-row">
                        <div class="min-w-0"><div class="text-xs font-medium ${hidden ? "t-muted" : "t-primary"}">${escapeHtml(item.label)}</div><div class="text-[10px] t-muted">${item.fixed ? "Her zaman görünür" : hidden ? "Gizli" : "Görünür"}</div></div>
                        <div class="flex items-center gap-1 shrink-0">
                            <button type="button" class="layout-action" data-layout-move="up" data-layout-id="${id}" aria-label="${item.label} yukarı taşı" ${index === 0 ? "disabled" : ""}>↑</button>
                            <button type="button" class="layout-action" data-layout-move="down" data-layout-id="${id}" aria-label="${item.label} aşağı taşı" ${index === state.homepageOrder.length - 1 ? "disabled" : ""}>↓</button>
                            ${item.fixed ? `<span class="px-2 text-[10px] t-muted">Sabit</span>` : `<button type="button" class="layout-action" data-layout-toggle="${id}" aria-pressed="${!hidden}" aria-label="${item.label} ${hidden ? "göster" : "gizle"}">${hidden ? "◌" : "◉"}</button>`}
                        </div>
                    </div>`;
                }).join("");
            }
            applyHomepageLayout();
            renderHomepageLayoutSettings();
            document.getElementById("homepage-layout-list").addEventListener("click", (e) => {
                const moveBtn = e.target.closest("[data-layout-move]");
                const toggleBtn = e.target.closest("[data-layout-toggle]");
                if (moveBtn) {
                    const index = state.homepageOrder.indexOf(moveBtn.dataset.layoutId);
                    const next = moveBtn.dataset.layoutMove === "up" ? index - 1 : index + 1;
                    if (index < 0 || next < 0 || next >= state.homepageOrder.length) return;
                    [state.homepageOrder[index], state.homepageOrder[next]] = [state.homepageOrder[next], state.homepageOrder[index]];
                } else if (toggleBtn) {
                    const id = toggleBtn.dataset.layoutToggle;
                    state.homepageHidden = state.homepageHidden.includes(id) ? state.homepageHidden.filter(x => x !== id) : [...state.homepageHidden, id];
                } else return;
                saveState();
                applyHomepageLayout();
                renderHomepageLayoutSettings();
            });

            // WEB UI 14: Favoriler listesine tıklayınca ilgili derse git
            document.getElementById("favorites-list").addEventListener("click", (e) => {
                const btn = e.target.closest("[data-favorite-jump]");
                if (!btn) return;
                const lessonId = btn.dataset.favoriteJump;
                document.getElementById("lessons-section").classList.remove("home-layout-hidden");
                if (!goToLesson(lessonId, "center")) return;
                setTimeout(() => {
                    const card = [...document.querySelectorAll(".lesson-card")].find(el => el.dataset.lessonId === lessonId);
                    if (!card) return;
                    card.classList.remove("favorite-target-glow");
                    void card.offsetWidth;
                    card.classList.add("favorite-target-glow");
                }, 140);
            });

            // WEB UI 14: Odaklanma Modu
            let focusModeOn = false;
            const focusBtn = document.getElementById("focus-mode-btn");
            function setFocusMode(enabled) {
                focusModeOn = !!enabled;
                document.documentElement.classList.toggle("focus-mode", focusModeOn);
                focusBtn.setAttribute("aria-pressed", String(focusModeOn));
                focusBtn.title = focusModeOn ? "Odaklanma Modundan Çık" : "Odaklanma Modu";
                document.getElementById("focus-mode-label").textContent = focusModeOn ? "Odaktan çık" : "Odak";
                if (focusModeOn) {
                    closeSettings();
                    toggleNotif(true);
                    togglePrefs(true);
                    const focusTarget = currentPageView === "home" ? document.getElementById("lessons-section") : document.getElementById("exam-page-view");
                    focusTarget?.scrollIntoView({ behavior: scrollMode(), block: "start" });
                    showToast("Odaklanma modu etkin.");
                } else showToast("Normal görünüme dönüldü.");
            }
            focusBtn.addEventListener("click", () => setFocusMode(!focusModeOn));
            document.addEventListener("keydown", (e) => { if (e.key === "Escape" && focusModeOn) setFocusMode(false); });

            // WEB UI 14: Sessiz, kullanıcı kontrollü arayüz sesleri
            document.addEventListener("click", (e) => {
                const button = e.target.closest("button");
                if (!button || button.closest(".liquid-switch-control") || button.id === "focus-mode-btn" || button.classList.contains("toggle-complete-btn") || button.classList.contains("favorite-toggle")) return;
                playInterfaceSound("tap");
            }, true);

            // Hızlı Tema ve Panel Tema Butonları
            // Liquid Glass: referans sitedeki renkli sweep bandı.
            const setLiquidMode = (mode, from) => {
                const samePack = state.pack === "liquid";
                if (samePack && state.liquidMode === mode) return;
                const change = () => { state.pack = "liquid"; state.liquidMode = mode; saveState(); applySettings(); };
                turnTheme(from, change, samePack);
            };
            const setJellykitMode = (mode, from) => {
                const samePack = state.pack === "jellykit";
                if (samePack && state.jellykitMode === mode) return;
                const change = () => {
                    state.pack = "jellykit";
                    state.jellykitMode = mode;
                    saveState(); applySettings();
                    showToast(mode === "light" ? "Jellykit açık görünüm uygulandı." : "Jellykit koyu görünüm uygulandı.");
                };
                turnTheme(from, change, samePack);
            };

            const setLiquidAccent = (value) => {
                state.pack = "liquid";
                state.liquidAccent = normalizeLiquidAccent(value);
                saveState();
                applySettings();
                showToast("Liquid Glass vurgu rengi uygulandı.");
            };
            document.getElementById("liquid-accent-input").addEventListener("input", (e) => setLiquidAccent(e.target.value));
            document.getElementById("liquid-accent-reset").addEventListener("click", () => setLiquidAccent("#3291ff"));
            document.querySelectorAll("[data-liquid-accent]").forEach((btn) => {
                btn.addEventListener("click", () => setLiquidAccent(btn.dataset.liquidAccent));
            });

            document.getElementById("liquid-appearance-reset").addEventListener("click", () => {
                state.liquidBlurLevel = DEFAULT_LIQUID_BLUR;
                state.liquidTransparency = DEFAULT_LIQUID_TRANSPARENCY;
                syncLiquidAppearance();
                saveState(true);
            });

            matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", e => { if (e.matches) cancelWeekTransitions(); });
            document.getElementById("quick-theme-btn").addEventListener("click", (e) => {
                const from = e.currentTarget;
                if (state.pack === "liquid") {
                    setLiquidMode(state.liquidMode === "light" ? "dark" : "light", from);
                    return;
                }
                if (state.pack === "jellykit") {
                    setJellykitMode(state.jellykitMode === "light" ? "dark" : "light", from);
                    return;
                }
                if (state.pack === "ios") {
                    setIosMode(state.iosMode === "light" ? "dark" : "light", from);
                    return;
                }
                const next = state.theme === "light" ? "dark" : "light";
                setThemeMode(next, from, true);
            });
            document.getElementById("theme-dark-btn").addEventListener("click", (e) => setThemeMode("dark", e.currentTarget));
            document.getElementById("theme-light-btn").addEventListener("click", (e) => setThemeMode("light", e.currentTarget));

            // Fare imleci görünümü seçimi (YALNIZCA Klasik Neon Stüdyo temasında ve masaüstünde aktif)
            document.getElementById("cursor-style-grid").addEventListener("click", (e) => {
                const btn = e.target.closest("[data-cursor-style]");
                if (!btn) return;
                if (state.mobileUiMode) {
                    showMobileRestrictionsModal(
                        "Fare İmleci Özelleştirme Mobil Arayüzde Kısıtlı",
                        "Dokunmatik ekranlarda fare imleci bulunmadığından ve sürekli ışık takibi mobil işlemciyi yorduğundan bu özellik Mobil Arayüz açıkken devre dışıdır."
                    );
                    return;
                }
                if (!isClassicPack(state.pack)) {
                    showToast("Fare imleci özelleştirme yalnızca Klasik Neon Stüdyo temasında kullanılabilir. Önce bu bölümdeki bir klasik tema seç.", true);
                    return;
                }
                state.cursorStyle = btn.dataset.cursorStyle;
                saveState();
                applySettings();
                const names = { halo: "Aura", focus: "Focus", spotlight: "Spotlight", trail: "İz", dot: "Minimal Nokta", orbit: "Yörünge", crosshair: "Hassas", diamond: "Kristal", pulse: "Pulse" };
                showToast(`${names[state.cursorStyle]} imleç efekti seçildi.`);
            });

            // Vurgu Renkleri (son kutu: Beyaz)
            document.querySelectorAll("#accent-swatches .swatch").forEach(btn => {
                btn.addEventListener("click", () => {
                    const next = btn.dataset.accent;
                    if (next === "white" && state.accent !== "white") state.lastAccent = state.accent;
                    if (!isClassicPack(state.pack)) state.pack = "classic";
                    state.accent = next;
                    saveState();
                    applySettings();
                    if (next === "white") showToast("Beyaz vurgu rengi aktif.");
                });
            });

            // İsim Kaydet
            document.getElementById("save-name-btn").addEventListener("click", () => {
                const n = formatUserName(document.getElementById("settings-name-input").value);
                if (!n) return;
                state.userName = n;
                saveState();
                syncUserName(n);
                refreshAllViews();
                showToast("İsim güncellendi.");
            });

            // İlerlemeyi Sıfırla
            const confirmBox = document.getElementById("reset-confirm-box");
            document.getElementById("reset-progress-btn").addEventListener("click", () => {
                confirmBox.classList.toggle("hidden");
            });
            document.getElementById("confirm-reset-no").addEventListener("click", () => {
                confirmBox.classList.add("hidden");
            });
            document.getElementById("confirm-reset-yes").addEventListener("click", () => {
                state.completedLessons = [];
                state.quizAnswers = {};
                state.completedTasks = [];
                state.weeklyProgress = {};
                state.courseProgressResetAt = Date.now();
                if (!progressIsRecord(state.progressItemChanges)) state.progressItemChanges = { lessons: {}, favorites: {} };
                state.progressItemChanges.lessons = {};
                saveState();
                presenceBeat();
                refreshAllViews();
                confirmBox.classList.add("hidden");
                showToast("Tüm ders ilerlemesi ve test cevapları sıfırlandı.", true);
            });

            // Ev Butonu
            document.getElementById("nav-home-btn").addEventListener("click", () => {
                toggleNotif(true);
                togglePrefs(true);
                switchPageView("home");
            });

            // Ayarlar Menüsü
            const prefsPopover = document.getElementById("prefs-popover");
            const prefsBackdrop = document.getElementById("prefs-backdrop");
            const prefsBtn = document.getElementById("open-prefs-btn");
            function togglePrefs(forceClose = false) {
                const shouldOpen = forceClose ? false : prefsPopover.classList.contains("hidden");
                prefsPopover.classList.toggle("hidden", !shouldOpen);
                prefsBackdrop.classList.toggle("hidden", !shouldOpen);
                prefsBtn.setAttribute("aria-expanded", String(shouldOpen));
                if (shouldOpen) toggleNotif(true);
            }
            prefsBtn.addEventListener("click", () => togglePrefs(false));
            document.getElementById("close-prefs-btn").addEventListener("click", () => togglePrefs(true));
            prefsBackdrop.addEventListener("click", () => togglePrefs(true));

            const handlePrefChange = (key, enabled, onMsg, offMsg) => {
                if (state.mobileUiMode && key === "studyTimerEnabled") {
                    showMobileRestrictionsModal(
                        "Yüzen Çalışma Adası Mobil Arayüzde Gizlidir",
                        "Telefon ekranında C# kod satırlarının üstünü kapatmaması için sağ üstte yüzen Pomodoro adası Mobil Arayüz açıkken gizlenir."
                    );
                    liquidSwitchControls["pref-timer-btn"]?.update({ checked: !!state.studyTimerEnabled });
                    return;
                }
                state[key] = !!enabled;
                saveState();
                applySettings();
                showToast(state[key] ? onMsg : offMsg, true);
            };

            // Mobil Arayüz Anahtarı, Cihaz Kilidi ve Uyarı Penceresi Olayları
            const handleMobileUiToggleClick = (enabled) => {
                closeSettings();
                togglePrefs(true);
                if (!detectMobileDevice()) {
                    state.mobileUiMode = false;
                    applySettings();
                    showDesktopMobileLockedModal();
                    return;
                }
                if (enabled) {
                    state.mobileUiPref = "on";
                    state.mobileUiMode = true;
                    state.wideMode = false;
                    saveState();
                    applySettings();
                    renderLessons();
                    showMobileRestrictionsModal(
                        "Mobil Arayüz Etkinleştirildi",
                        "Telefonun için hızlı, sade ve tek el kullanımına uygun Mobil Arayüz açıldı. Akıcılığı korumak için aşağıdaki özellikler otomatik kısıtlandı:"
                    );
                } else if (state.mobileUiMode) {
                    state.mobileUiPref = "off";
                    state.mobileUiMode = false;
                    state.mobileRecommendDismissed = false;
                    saveState();
                    applySettings();
                    renderLessons();
                    showToast("Mobil Arayüz kapatıldı. Telefon performansın düşerse öneri bandından tekrar açabilirsin.", true);
                }
            };

            if (!window.liquidGlassControls) throw new Error("Liquid Glass controls are unavailable.");
            const controlColor = liquidControlColor();
            const mountRange = (id, props) => {
                liquidRangeControls[id] = window.liquidGlassControls.mountRange(id, {
                    size: "md",
                    showValue: false,
                    color: controlColor,
                    ...props,
                });
            };
            const mountSwitch = (id, props) => {
                liquidSwitchControls[id] = window.liquidGlassControls.mountSwitch(id, {
                    size: "md",
                    labelSide: "left",
                    color: controlColor,
                    ...props,
                });
            };

            // Reuse the same genuine LiquidGlass range as the font-size control.
            const changeLiquidAppearance = (key, normalize) => value => {
                if (state.pack !== "liquid" || state.simpleMode) return;
                state[key] = normalize(value);
                syncLiquidAppearance();
                saveState(true);
            };
            mountRange("liquid-blur-slider", {
                value: state.liquidBlurLevel, min: MIN_LIQUID_BLUR, max: MAX_LIQUID_BLUR, step: 1,
                label: "LiquidGlass Bulanıklık",
                onChange: changeLiquidAppearance("liquidBlurLevel", normalizeLiquidBlur)
            });
            mountRange("liquid-transparency-slider", {
                value: state.liquidTransparency, min: MIN_LIQUID_TRANSPARENCY, max: 100, step: 1,
                label: "LiquidGlass Saydamlık",
                onChange: changeLiquidAppearance("liquidTransparency", normalizeLiquidTransparency)
            });
            syncLiquidAppearance();

            let blurValueChanged = false;
            mountRange("blur-slider", {
                value: state.blur,
                min: 8,
                max: 34,
                label: "Bulanıklık",
                onChange: (value) => {
                    blurValueChanged = true;
                    state.blur = Number(value);
                    saveState();
                    applySettings();
                },
            });
            const showBlurRestriction = () => {
                if (!blurValueChanged) return;
                blurValueChanged = false;
                if (state.mobileUiMode) {
                    showMobileRestrictionsModal(
                        "Cam Bulanıklık Katmanı Mobil Arayüzde Devre Dışı",
                        "Telefonlarda kaydırma sırasında takılmayı ve aşırı GPU/pil tüketimini önlemek için arka plan cam bulanıklığı (backdrop-blur) Mobil Arayüz açıkken uygulanmaz."
                    );
                }
            };
            document.getElementById("blur-slider").addEventListener("pointerup", showBlurRestriction);
            document.getElementById("blur-slider").addEventListener("keyup", showBlurRestriction);
            mountRange("glass-opacity-slider", {
                value: state.glassOpacity,
                min: 0,
                max: 35,
                step: 1,
                label: "Saydamlık",
                onChange: (value) => {
                    state.glassOpacity = Number(value);
                    saveState();
                    applySettings();
                },
            });
            mountRange("font-slider", {
                value: state.fontScale,
                min: 90,
                max: 115,
                step: 5,
                label: "Yazı Ölçeği",
                onChange: (value) => {
                    state.fontScale = Number(value);
                    saveState();
                    applySettings();
                },
            });
            mountRange("ct-dim", {
                value: 35,
                min: 0,
                max: 85,
                label: "Karartma / perdeleme",
                onChange: (value) => {
                    if (ctDraft) { ctDraft.dim = Number(value); ctSync(); }
                },
            });
            mountRange("ct-blur", {
                value: 0,
                min: 0,
                max: 24,
                label: "Fon bulanıklığı",
                onChange: (value) => {
                    if (ctDraft) { ctDraft.blur = Number(value); ctSync(); }
                },
            });

            mountSwitch("toggle-fx-btn", {
                checked: fxActive(),
                label: "Özel İmleç & 3D Eğim",
                description: "Işık takibi ve kart eğimi",
                onChange: (enabled) => {
                    if (state.mobileUiMode) {
                        showMobileRestrictionsModal(
                            "Özel İmleç & 3D Kart Eğimi Mobil Arayüzde Kısıtlı",
                            "Mobil Arayüz açıkken kart 3D eğimi ve ışık takip efektleri 60 FPS akıcılık için kapatılmıştır."
                        );
                        liquidSwitchControls["toggle-fx-btn"]?.update({ checked: fxActive() });
                        return;
                    }
                    if (!isClassicPack(state.pack)) {
                        showToast("Özel imleç ve 3D eğim ayarı yalnızca Klasik Neon Stüdyo teması seçiliyken değiştirilebilir.", true);
                        liquidSwitchControls["toggle-fx-btn"]?.update({ checked: fxActive() });
                        return;
                    }
                    if (state.simpleMode) {
                        showToast("Sade Mod açıkken efektler kapalıdır.", true);
                        liquidSwitchControls["toggle-fx-btn"]?.update({ checked: fxActive() });
                        return;
                    }
                    state.fxEnabled = enabled;
                    saveState();
                    applySettings();
                },
            });
            mountSwitch("toggle-ui-sounds-btn", {
                checked: !!state.uiSounds,
                label: "Tuş ve arayüz sesleri",
                description: "Butonlarda hafif, kısa dokunuş sesi",
                onChange: (enabled) => {
                    state.uiSounds = enabled;
                    saveState();
                    showToast(state.uiSounds ? "Tuş sesleri açıldı." : "Tuş sesleri kapatıldı.");
                    if (state.uiSounds) playInterfaceSound("tap");
                },
            });
            mountSwitch("toggle-completion-sounds-btn", {
                checked: !!state.completionSounds,
                label: "Konu tamamlama sesi",
                description: "Bir konu tamamlandığında kısa başarı tonu",
                onChange: (enabled) => {
                    state.completionSounds = enabled;
                    saveState();
                    showToast(state.completionSounds ? "Konu tamamlama sesi açıldı." : "Konu tamamlama sesi kapatıldı.");
                    if (state.completionSounds) playInterfaceSound("complete");
                },
            });

            const mobileDevice = detectMobileDevice();
            mountSwitch("pref-mobile-ui-btn", {
                checked: !!state.mobileUiMode,
                disabled: !mobileDevice,
                label: "Mobil Arayüz",
                description: mobileDevice
                    ? "Mobil cihazlar için sade, hızlı ve pil dostu görünüm"
                    : "Masaüstünde kullanılamıyor",
                onChange: handleMobileUiToggleClick,
            });
            mountSwitch("pref-countdown-btn", {
                checked: !!state.showExamCountdown,
                label: "Sınav Sayacı",
                description: "Ana ekrandaki geri sayımı göster",
                onChange: (enabled) => handlePrefChange("showExamCountdown", enabled, "Sınav sayacı gösteriliyor.", "Sınav sayacı gizlendi."),
            });
            mountSwitch("pref-popups-btn", {
                checked: !!state.popupsEnabled,
                label: "Pop-up Bildirimler",
                description: "Kapalıyken yalnızca sistem mesajları görünür",
                onChange: (enabled) => handlePrefChange("popupsEnabled", enabled, "Pop-up bildirimler açıldı.", "Pop-up bildirimler kapatıldı. Sistem mesajları görünmeye devam eder."),
            });
            mountSwitch("pref-simple-btn", {
                checked: !!state.simpleMode,
                label: "Sade Mod (Performans)",
                description: "Animasyon ve efektleri kapatır, renkleri düzleştirir",
                onChange: (enabled) => handlePrefChange("simpleMode", enabled, "Sade Mod açıldı.", "Sade Mod kapatıldı."),
            });
            mountSwitch("pref-wide-btn", {
                checked: false,
                disabled: true,
                label: "Geniş Ekran Modu",
                description: "Kutuları ve sayfayı sağa sola genişletir. Şu anda kullanılamıyor.",
            });
            mountSwitch("pref-timer-btn", {
                checked: !!state.studyTimerEnabled,
                label: "Ders Çalışma Sayacı",
                description: "Sayfa aşağı kaydırıldığında menü yanında dinamik ada sayacını gösterir",
                onChange: (enabled) => handlePrefChange("studyTimerEnabled", enabled, "Ders çalışma sayacı gösteriliyor.", "Ders çalışma sayacı gizlendi."),
            });
            syncLiquidControls(mobileDevice);

            document.getElementById("pref-mobile-info-btn")?.addEventListener("click", () => {
                closeSettings();
                togglePrefs(true);
                if (!detectMobileDevice()) showDesktopMobileLockedModal();
                else showMobileRestrictionsModal();
            });
            document.getElementById("banner-enable-mobile-btn")?.addEventListener("click", () => {
                if (!detectMobileDevice()) { showDesktopMobileLockedModal(); return; }
                closeSettings();
                state.mobileUiPref = "on";
                state.mobileUiMode = true;
                state.wideMode = false;
                saveState();
                applySettings();
                renderLessons();
                showMobileRestrictionsModal(
                    "Mobil Arayüz Etkinleştirildi",
                    "Telefonun için optimize edilmiş hızlı görünüm açıldı. Pil ve hız için kısıtlanan masaüstü özellikleri:"
                );
            });
            document.getElementById("banner-dismiss-mobile-btn")?.addEventListener("click", () => {
                state.mobileRecommendDismissed = true;
                saveState();
                applySettings();
            });
            document.getElementById("mobile-guard-close-x")?.addEventListener("click", closeMobileGuardModal);
            document.getElementById("mobile-guard-primary-btn")?.addEventListener("click", closeMobileGuardModal);
            document.getElementById("mobile-guard-secondary-btn")?.addEventListener("click", () => {
                const fn = mobileGuardSecondaryHandler;
                closeMobileGuardModal();
                if (typeof fn === "function") fn();
            });
            document.getElementById("mobile-guard-modal")?.addEventListener("click", (e) => {
                if (e.target.id === "mobile-guard-modal") closeMobileGuardModal();
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape") closeMobileGuardModal();
            });
            document.getElementById("mobile-ui-dock")?.addEventListener("click", (e) => {
                const btn = e.target.closest("[data-mdock]");
                if (!btn) return;
                navigateQuickTab(btn.dataset.mdock);
            });
            // Mobil cihazdan girip Mobil Arayüzü daha önce kapatmış kullanıcıyı bildirimle karşıla
            if (detectMobileDevice() && !state.mobileUiMode) {
                setTimeout(() => {
                    if (detectMobileDevice() && !state.mobileUiMode) {
                        showToast("📱 Mobil cihazdan giriş yaptın! Daha hızlı ve akıcı kullanım için Mobil Arayüz'ü açmanı öneririz.", true);
                    }
                }, 1400);
            }

            let showFullscreenSuggestion = true;
            try {
                const suggestionKey = "ktu_fullscreen_suggestion_shown_v1";
                showFullscreenSuggestion = sessionStorage.getItem(suggestionKey) !== "1";
                if (showFullscreenSuggestion) sessionStorage.setItem(suggestionKey, "1");
            } catch (error) {
                console.warn("Tam ekran önerisi oturumda saklanamadı:", error);
            }
            if (showFullscreenSuggestion) {
                setTimeout(() => {
                    showToast("Siteyi daha rahat kullanmak için F11 tuşuna basarak tam ekran modunu açabilirsin.", true, 6000);
                }, 4200);
            }

            // Kalıcı Notlar (çoklu not + zengin metin; ilerleme sıfırlansa bile silinmez)
            const NOTES_V1 = LEGACY_USER_NOTES_STORAGE_KEY;
            const NOTES_V2 = USER_NOTES_STORAGE_KEY;
            const notesFab = document.getElementById("notes-fab");
            const notesPanel = document.getElementById("notes-panel");
            const ed = document.getElementById("notes-editor");
            const nSel = document.getElementById("notes-select");
            const notesStatus = document.getElementById("notes-status");
            const maxBtn = document.getElementById("notes-max-btn");
            const ICON_EXPAND = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
            const ICON_SHRINK = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
            let notesSaveFailed = false;
            let nb = { notes: [], active: null };
            const newId = () => "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
            const activeNote = () => nb.notes.find((n) => n.id === nb.active);
            const titleOf = () => {
                const t = (ed.innerText || "").split("\n").map((x) => x.trim()).find(Boolean) || "";
                return t ? t.slice(0, 28) : "Yeni not";
            };

            function loadNb() {
                try {
                    const raw = localStorage.getItem(NOTES_V2);
                    if (raw) { const o = JSON.parse(raw); if (o && Array.isArray(o.notes)) nb = o; }
                    else {
                        const old = localStorage.getItem(NOTES_V1) || "";
                        const html = escapeHtml(old).replace(/\n/g, "<br>");
                        nb.notes = [{ id: newId(), title: old.trim().split("\n")[0].slice(0, 28) || "Yeni not", html }];
                    }
                } catch (e) { notesStatus.textContent = "Tarayıcı depolaması kapalı"; }
                if (!nb.notes.length) nb.notes = [{ id: newId(), title: "Yeni not", html: "" }];
                if (!Array.isArray(nb.deleted)) nb.deleted = [];
                if (!activeNote()) nb.active = nb.notes[0].id;
            }
            function saveNb() {
                try {
                    localStorage.setItem(NOTES_V2, JSON.stringify(nb));
                    notesStatus.textContent = "Kaydedildi ✓";
                    notesSaveFailed = false;
                } catch (e) {
                    notesStatus.textContent = "Kaydedilemedi!";
                    if (!notesSaveFailed) showToast("Not kaydedilemedi: tarayıcı depolaması dolu veya kapalı.", true);
                    notesSaveFailed = true;
                }
                scheduleProgressSync();
            }
            function updateNotesMeta() {
                document.getElementById("notes-count").textContent = `${(ed.innerText || "").replace(/\n$/, "").length} karakter`;
                document.getElementById("notes-dot").classList.toggle("hidden", !nb.notes.some((n) => (n.html || "").replace(/<[^>]*>/g, "").trim()));
            }
            function renderNb() {
                nSel.innerHTML = nb.notes.map((n) => `<option value="${n.id}">${escapeHtml(n.title || "Yeni not")}</option>`).join("");
                nSel.value = nb.active;
                ed.innerHTML = activeNote().html || "";
                updateNotesMeta();
            }
            const toggleNotes = (forceClose = false) => {
                const shouldOpen = forceClose ? false : notesPanel.classList.contains("hidden");
                notesPanel.classList.toggle("hidden", !shouldOpen);
                notesFab.setAttribute("aria-expanded", String(shouldOpen));
                if (shouldOpen) ed.focus();
            };
            const dl = (name, mime, text) => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([text], { type: mime + ";charset=utf-8" }));
                a.download = name;
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
            };
            const fileBase = () => (titleOf().replace(/[\\/:*?"<>|]+/g, "").trim() || "not").replace(/\s+/g, "-");
            const syncTools = () => {
                document.querySelectorAll("#notes-toolbar [data-cmd]").forEach((b) => {
                    let on = false;
                    try { on = b.dataset.cmd !== "removeFormat" && document.queryCommandState(b.dataset.cmd); } catch (e) {}
                    b.classList.toggle("on", on);
                });
            };
            const onEdit = () => {
                const n = activeNote();
                n.html = ed.innerHTML;
                n.title = titleOf();
                n.updated = Date.now();
                const opt = nSel.options[nSel.selectedIndex];
                if (opt) opt.textContent = n.title;
                saveNb();
                updateNotesMeta();
            };

            loadNb();
            renderNb();
            window.addEventListener("ktu-user-progress-updated", () => {
                const editing = document.activeElement === ed;
                const activeId = nb.active;
                loadNb();
                if (editing && nb.notes.some((note) => note.id === activeId)) {
                    nb.active = activeId;
                    nSel.innerHTML = nb.notes.map((note) => `<option value="${note.id}">${escapeHtml(note.title || "Yeni not")}</option>`).join("");
                    nSel.value = nb.active;
                    updateNotesMeta();
                } else {
                    renderNb();
                }
            });
            maxBtn.innerHTML = ICON_EXPAND;

            ed.addEventListener("input", onEdit);
            ed.addEventListener("paste", (e) => {
                e.preventDefault();
                document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain"));
            });
            document.addEventListener("selectionchange", () => { if (document.activeElement === ed) syncTools(); });
            document.getElementById("notes-toolbar").addEventListener("mousedown", (e) => e.preventDefault());
            document.getElementById("notes-toolbar").addEventListener("click", (e) => {
                const b = e.target.closest("[data-cmd]");
                if (!b) return;
                ed.focus();
                document.execCommand(b.dataset.cmd, false, null);
                onEdit(); syncTools();
            });
            nSel.addEventListener("change", () => { nb.active = nSel.value; saveNb(); renderNb(); });
            document.getElementById("notes-new-btn").addEventListener("click", () => {
                const n = { id: newId(), title: "Yeni not", html: "" };
                nb.notes.unshift(n); nb.active = n.id;
                saveNb(); renderNb(); ed.focus();
                showToast("Yeni not oluşturuldu.");
            });
            document.getElementById("notes-del-btn").addEventListener("click", () => {
                if (!confirm("Bu not tamamen silinsin mi? Bu işlem geri alınamaz.")) return;
                const removed = activeNote();
                if (removed) nb.deleted.push({ id: removed.id, deletedAt: Date.now() });
                nb.notes = nb.notes.filter((n) => n.id !== nb.active);
                if (!nb.notes.length) nb.notes = [{ id: newId(), title: "Yeni not", html: "" }];
                nb.active = nb.notes[0].id;
                saveNb(); renderNb();
                showToast("Not silindi.");
            });
            document.getElementById("notes-dl-txt").addEventListener("click", () => {
                dl(fileBase() + ".txt", "text/plain", ed.innerText);
                showToast("Not .txt olarak indirildi.");
            });
            document.getElementById("notes-dl-html").addEventListener("click", () => {
                dl(fileBase() + ".html", "text/html", `<!doctype html><html lang="tr"><meta charset="utf-8"><title>${escapeHtml(titleOf())}</title><body style="font-family:system-ui,sans-serif;max-width:720px;margin:2rem auto;line-height:1.6">${ed.innerHTML}</body></html>`);
                showToast("Not biçimli (.html) olarak indirildi.");
            });
            maxBtn.addEventListener("click", () => {
                const big = notesPanel.classList.toggle("notes-max");
                maxBtn.innerHTML = big ? ICON_SHRINK : ICON_EXPAND;
                const t = big ? "Pencereyi küçült" : "Pencereyi büyüt";
                maxBtn.title = t; maxBtn.setAttribute("aria-label", t);
                ed.focus();
            });
            window.addEventListener("storage", (e) => {
                if (e.key === NOTES_V2) { loadNb(); renderNb(); }
            });
            notesFab.addEventListener("click", () => toggleNotes(false));
            document.getElementById("close-notes-btn").addEventListener("click", () => toggleNotes(true));

            // Hap bar: kaydırınca üst bar küçülür, her zaman üstte kalır
            const navHeader = document.querySelector("header.sticky");
            const onNavScroll = () => {
                const y = window.scrollY;
                if (y > 90) {
                    navHeader.classList.add("nav-pill");
                } else if (y < 30) {
                    navHeader.classList.remove("nav-pill");
                    const pop = document.getElementById("timer-expanded-popover");
                    const chev = document.getElementById("timer-chevron");
                    if (pop && !pop.classList.contains("hidden")) {
                        pop.classList.add("hidden");
                        if (chev) chev.style.transform = "rotate(0deg)";
                    }
                }
            };
            window.addEventListener("scroll", onNavScroll, { passive: true });
            onNavScroll();

            initCustomThemes();

            // Tema paketi seçimi
            document.getElementById("settings-drawer").addEventListener("click", (e) => {
                const liquidBtn = e.target.closest("[data-liquid-mode]");
                if (liquidBtn) {
                    setLiquidMode(liquidBtn.dataset.liquidMode === "light" ? "light" : "dark", liquidBtn);
                    return;
                }
                const modeBtn = e.target.closest("[data-jellykit-mode]");
                if (modeBtn) {
                    setJellykitMode(modeBtn.dataset.jellykitMode === "light" ? "light" : "dark", modeBtn);
                    return;
                }
                const b = e.target.closest("[data-pack-btn]");
                if (!b) return;
                const nextPack = b.dataset.packBtn || "liquid";
                state.pack = nextPack;
                if (nextPack !== "jellykit" && nextPack !== "liquid" && nextPack !== "classic") {
                    state.theme = PACKS[nextPack]?.light ? "light" : "dark";
                }
                saveState(); applySettings();
                const toastMsg = nextPack === "liquid"
                    ? "Varsayılan LiquidGlass teması uygulandı."
                    : nextPack === "jellykit"
                        ? `Jellykit ${state.jellykitMode === "light" ? "açık" : "koyu"} görünümü uygulandı.`
                        : nextPack === "classic"
                            ? "Klasik Neon Stüdyo · Klasik Buz teması ve imleç özelleştirme aktif."
                            : "Klasik Neon Stüdyo tema paketi uygulandı.";
                showToast(toastMsg);
            });
            document.getElementById("accent-swatches").addEventListener("click", () => {
                if (!isClassicPack(state.pack)) { state.pack = "classic"; saveState(); }
            }, true);

            // Jellykit kenar çubuğu: üst menüdeki asıl düğmeleri tetikler, kendi mantığı yoktur
            (() => {
                const side = document.getElementById("jk-sidebar");
                if (!side) return;
                const clickById = (id) => document.getElementById(id)?.click();
                side.addEventListener("click", (e) => {
                    const item = e.target.closest("[data-jk-go]");
                    if (!item) return;
                    const go = item.dataset.jkGo;
                    if (go === "search") clickById("search-btn");
                    else if (go === "home") clickById("nav-home-btn");
                    else if (go === "exams") clickById("nav-exams-btn");
                    else if (go === "settings") clickById("open-settings-btn");
                    else if (go === "prefs") clickById("open-prefs-btn");
                    else if (go === "license") clickById("nav-license-badge");
                    else if (go === "favorites") document.getElementById("favorites-section")?.scrollIntoView({ behavior: scrollMode(), block: "start" });
                    else document.querySelector(`.nav-home-link[data-home-scroll="${go}"]`)?.click();
                });
                const spyIds = ["guide-section", "lessons-section", "practice-section", "quiz-section"];
                const spy = () => {
                    if (state.pack !== "jellykit") return;
                    let cur = "home";
                    const exam = document.getElementById("exam-page-view");
                    if (exam && exam.offsetParent !== null) cur = "exams";
                    else spyIds.forEach((id) => {
                        const el = document.getElementById(id);
                        if (el && el.offsetParent !== null && el.getBoundingClientRect().top <= 160) cur = id;
                    });
                    side.querySelectorAll(".jk-item").forEach((b) => b.classList.toggle("is-active", b.dataset.jkGo === cur));
                };
                window.addEventListener("scroll", spy, { passive: true });
                document.addEventListener("click", () => setTimeout(spy, 450), true);
                const lc = document.getElementById("lessons-container");
                const cnt = side.querySelector('[data-jk-count="lessons"]');
                const updCount = () => { if (cnt && lc) cnt.textContent = lc.querySelectorAll(":scope > article").length || ""; };
                if (lc) new MutationObserver(updCount).observe(lc, { childList: true });
                updCount(); spy();
            })();

            // Arama paleti (Ctrl+K) + Kaldığın yerden devam et
            const pal = document.createElement("div");
            pal.id = "ktu-search-overlay";
            pal.className = "hidden";
            pal.setAttribute("role", "dialog");
            pal.setAttribute("aria-modal", "true");
            pal.setAttribute("aria-label", "Hızlı arama");
            pal.innerHTML = `<div id="ktu-search-host" hidden></div><div id="ktu-search-fallback" class="ktu-search-fallback">
                <div class="ktu-search-header"><span>Hızlı Arama</span><button id="palette-close" type="button" class="ktu-search-close" aria-label="Aramayı kapat">Esc <span aria-hidden="true">×</span></button></div>
                <input id="palette-input" placeholder="Ders, sınav veya not ara…" autocomplete="off" class="w-full px-5 py-4 bg-transparent border-b border-white/10 text-sm t-primary focus:outline-none">
                <div id="palette-list" class="max-h-[50vh] overflow-y-auto p-2"></div>
                <div class="px-4 py-2 text-[11px] t-muted border-t border-white/10 flex justify-between"><span>↑↓ gez • Enter aç</span><span>Esc kapat</span></div></div>`;
            document.body.appendChild(pal);
            const pIn = pal.querySelector("#palette-input"), pList = pal.querySelector("#palette-list");
            const lower = (t) => String(t || "").toLocaleLowerCase("tr").replace(/<[^>]*>/g, "");
            let pItems = [], pSel = 0, unmountSearch = null, previousSearchFocus = null;
            const glassHost = pal.querySelector("#ktu-search-host"), fallbackHost = pal.querySelector("#ktu-search-fallback");

            const buildItems = () => {
                const items = [
                    { group: "pages", ico: "🏠", t: "Ana Sayfa", sub: "Sayfa", run: () => switchPageView("home") },
                    { group: "pages", ico: "📅", t: "Sınav Takvimi", sub: "Sayfa", run: () => switchPageView("exams") },
                    { group: "pages", ico: "🎓", t: "Sınava Hazırlık", sub: "Final sayfası", run: () => switchPageView("prep") },
                    { group: "pages", ico: "🧩", t: "Kod Pratiği", sub: "Bölüm", run: () => switchPageView("home", "practice-section") },
                    { group: "pages", ico: "📝", t: "Test", sub: "Bölüm", run: () => switchPageView("home", "quiz-section") }
                ];
                getLessons(state.userName).forEach((l) => items.push({ group: "lessons", ico: "📘", t: `${l.order}. ${l.title}`, sub: l.tag, hay: l.summary, run: () => goToLesson(l.id) }));
                EXAM_SCHEDULE.forEach((x) => items.push({ group: "exams", ico: "⏰", t: `${x.course} • ${x.examType}`, sub: formatTurkishExamDate(new Date(x.dateISO)), run: () => switchPageView("exams") }));
                nb.notes.forEach((n) => items.push({ group: "notes", ico: "🗒️", t: n.title || "Yeni not", sub: "Notlarım", hay: (n.html || ""), run: () => { nb.active = n.id; saveNb(); renderNb(); toggleNotes(false); } }));
                return items;
            };
            const drawPalette = () => {
                const q = lower(pIn.value.trim());
                pItems = buildItems().filter((x) => !q || lower(x.t + " " + x.sub + " " + (x.hay || "")).includes(q)).slice(0, 12);
                pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
                pList.innerHTML = pItems.length ? pItems.map((x, i) => `<div data-i="${i}" class="${i === pSel ? "sel " : ""}flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer hover:bg-white/5"><span>${x.ico}</span><div class="min-w-0"><div class="text-sm font-semibold t-primary truncate">${escapeHtml(x.t)}</div><div class="text-[11px] t-muted truncate">${escapeHtml(x.sub)}</div></div></div>`).join("") : `<div class="p-4 text-xs t-muted">Sonuç bulunamadı.</div>`;
            };
            const closePal = (restoreFocus = true) => {
                if (pal.classList.contains("hidden")) return;
                pal.classList.add("hidden");
                pal.classList.remove("search-open");
                if (unmountSearch) { unmountSearch(); unmountSearch = null; }
                if (restoreFocus && previousSearchFocus?.isConnected) previousSearchFocus.focus({ preventScroll:true });
                previousSearchFocus = null;
            };
            const openPal = () => {
                if (!pal.classList.contains("hidden")) { (glassHost.hidden ? pIn : glassHost.querySelector("input"))?.focus(); return; }
                previousSearchFocus = document.activeElement;
                pal.classList.remove("hidden");
                pal.classList.add("search-open");
                const useGlass = !state.simpleMode && !!window.ktuGlassSearch;
                glassHost.hidden = !useGlass; fallbackHost.hidden = useGlass;
                if (useGlass) {
                    const items = buildItems();
                    unmountSearch = window.ktuGlassSearch.mount(glassHost, items, index => {
                        const item = items[index];
                        if (item) { closePal(false); item.run(); }
                    }, () => closePal());
                } else {
                    pIn.value = ""; pSel = 0; drawPalette(); pIn.focus();
                }
            };
            const runSel = () => { const it = pItems[pSel]; if (it) { closePal(false); it.run(); } };
            pal.querySelector("#palette-close").addEventListener("click", () => closePal());
            pIn.addEventListener("input", () => { pSel = 0; drawPalette(); });
            pIn.addEventListener("keydown", (e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); pSel = Math.max(0, Math.min(pSel + 1, pItems.length - 1)); drawPalette(); pList.querySelector(".sel")?.scrollIntoView({block:"nearest"}); }
                else if (e.key === "ArrowUp") { e.preventDefault(); pSel = Math.max(pSel - 1, 0); drawPalette(); pList.querySelector(".sel")?.scrollIntoView({block:"nearest"}); }
                else if (e.key === "Enter") { e.preventDefault(); runSel(); }
            });
            pList.addEventListener("click", (e) => { const r = e.target.closest("[data-i]"); if (r) { pSel = +r.dataset.i; runSel(); } });
            pal.addEventListener("mousedown", (e) => { if (e.target === pal) closePal(); });
            pal.addEventListener("keydown", e => {
                if (e.key !== "Tab" || e.defaultPrevented) return;
                const focusable = [...pal.querySelectorAll("input,button,[tabindex]")].filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length && !el.closest("[hidden],[aria-hidden=true]"));
                const first = focusable[0], last = focusable.at(-1);
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
            });
            document.getElementById("search-btn").addEventListener("click", openPal);
            document.addEventListener("keydown", (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPal(); }
                else if (e.key === "Escape") closePal();
            });

            // Kaldığın yerden devam et (ders kimliğiyle kaydedilir; hafta eklense de sıra değişse de doğru derse gider)
            const resume = document.createElement("button");
            resume.type = "button";
            resume.className = "hidden resume-glass w-full text-left px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer transition-all";
            document.getElementById("lessons-container").before(resume);
            const readLastLessonId = () => {
                try { const v = JSON.parse(localStorage.getItem(LAST_LESSON_KEY) || "null"); return v && v.id ? String(v.id) : null; } catch (e) { return null; }
            };
            const updateResume = () => {
                const id = readLastLessonId();
                const lesson = id ? getLessons(state.userName).find((l) => l.id === id) : null;
                const ok = state.authorized && !!lesson;
                resume.classList.toggle("hidden", !ok);
                if (ok) {
                    const wk = PUBLISHED_WEEKS.find((w) => w.id === lesson.weekId);
                    resume.textContent = `↻ Kaldığın yerden devam et: ${wk && PUBLISHED_WEEKS.length > 1 ? wk.label + " • " : ""}${lesson.title}`;
                    resume.onclick = () => goToLesson(lesson.id);
                }
            };
            updateResumeHook = updateResume;
            // Konum yalnızca kullanıcı gerçekten kaydırdığında kaydedilir; sayfa yüklenirken tarayıcının
            // kendiliğinden tetiklediği kaydırmalar kaydı bozmaz.
            let userMoved = false;
            ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => window.addEventListener(ev, () => { userMoved = true; }, { passive: true, capture: true }));
            let rafBusy = false;
            window.addEventListener("scroll", () => {
                if (rafBusy || !userMoved || currentPageView !== "home" || !state.authorized) return;
                if (Date.now() < programmaticScrollUntil) return;
                rafBusy = true;
                requestAnimationFrame(() => {
                    rafBusy = false;
                    const cards = [...document.querySelectorAll("#lessons-container > .lesson-card")];
                    const y = window.innerHeight * 0.4;
                    const hit = cards.find((c) => { const r = c.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
                    if (hit && hit.dataset.lessonId) {
                        try { localStorage.setItem(LAST_LESSON_KEY, JSON.stringify({ id: hit.dataset.lessonId })); } catch (e) {}
                        updateResume();
                    }
                });
            }, { passive: true });
            updateResume();
            window.addEventListener("pagehide", updateResume);

            document.addEventListener("keydown", (e) => {
                if (e.key !== "Escape") return;
                closeSettings();
                togglePrefs(true);
                toggleNotes(true);
            });

            // Pratik Kodunu / İpucunu İndir
            document.getElementById("practice-download-btn").addEventListener("click", () => {
                if (!state.authorized) { openLicenseModal(true); return; }
                downloadCode(document.getElementById("practice-editor").value, `pratik-gorev-${activePracticeIndex + 1}`);
            });
            document.getElementById("practice-hint-download-btn").addEventListener("click", () => {
                if (!state.authorized) { openLicenseModal(true); return; }
                const task = getPracticeTasks(state.userName)[activePracticeIndex];
                if (!task) { showToast("Bu hafta için henüz ipucu eklenmedi."); return; }
                downloadCode(task.hint, `ipucu-gorev-${activePracticeIndex + 1}`);
            });

            // Pratik Sekmeleri ve Butonları
            document.getElementById("practice-tabs").addEventListener("click", (e) => {
                const btn = e.target.closest("[data-task]");
                if (btn) renderPracticeTask(Number(btn.dataset.task));
            });

            document.getElementById("practice-hint-btn").addEventListener("click", () => {
                if (!state.authorized) { openLicenseModal(true); return; }
                document.getElementById("practice-hint-box").classList.toggle("hidden");
            });

            document.getElementById("practice-solution-btn").addEventListener("click", () => {
                if (!state.authorized) { openLicenseModal(true); return; }
                const tasks = getPracticeTasks(state.userName);
                const task = tasks[activePracticeIndex];
                if (!task) { showToast("Bu hafta için henüz örnek çözüm eklenmedi."); return; }
                document.getElementById("practice-editor").value = task.solution;
                showToast("Örnek çözüm editöre yerleştirildi.");
            });

            document.getElementById("practice-check-btn").addEventListener("click", () => {
                if (!state.authorized) { openLicenseModal(true); return; }
                const code = document.getElementById("practice-editor").value;
                const tasks = getPracticeTasks(state.userName);
                const task = tasks[activePracticeIndex];
                const fb = document.getElementById("practice-feedback");
                if (!task) {
                    fb.className = "rounded-2xl p-4 text-xs sm:text-sm bg-white/5 border border-white/10 t-secondary";
                    fb.textContent = "Bu hafta için henüz doğrulanabilir bir görev eklenmedi.";
                    fb.classList.remove("hidden");
                    return;
                }
                const result = task.validate(code);
                fb.classList.remove("hidden");

                if (result.ok) {
                    fb.className = "rounded-2xl p-4 text-xs sm:text-sm space-y-2 bg-emerald-500/12 border border-emerald-500/35 text-emerald-300";
                    fb.innerHTML = `
                        <div class="font-semibold">Temel yapı kontrolü başarılı.</div>
                        <div>Görevde istenen yapılar kodunda bulundu; çözümün doğruluğu kesinleşmemiştir.</div>
                        <div class="font-semibold t-primary">Beklenen örnek çıktı (görev simülasyonu)</div>
                        <div class="p-3 rounded-xl terminal-surface font-mono text-xs text-slate-200">&gt;_ ${escapeHtml(result.simOut ?? "Örnek çıktı yok.")}</div>
                        <div class="opacity-80">Bu senin kodunun gerçek çıktısı değildir. Kod derlenmedi ve çalıştırılmadı.</div>
                    `;
                    const completedTasks = getWeekProgress().completedTasks;
                    if (!completedTasks.includes(activePracticeIndex)) {
                        completedTasks.push(activePracticeIndex);
                        playInterfaceSound("complete");
                        saveState();
                        renderPracticeTask(activePracticeIndex);
                        fb.classList.remove("hidden");
                    }
                } else {
                    fb.className = "rounded-2xl p-4 text-xs sm:text-sm bg-rose-500/12 border border-rose-500/35 text-rose-300";
                    fb.textContent = result.msg + " Bu kontrol gerçek C# derlemesi veya kod çalıştırma yapmaz.";
                }
            });
        });

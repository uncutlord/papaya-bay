import{a as V}from"./react-chunk-745PPQSI.js";import{a as d,b as I}from"./react-chunk-ZU674JZZ.js";var w=d(h=>{"use strict";/**
 * @license React
 * use-sync-external-store-shim.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var f=V();function _(e,u){return e===u&&(e!==0||1/e===1/u)||e!==e&&u!==u}var g=typeof Object.is=="function"?Object.is:_,x=f.useState,G=f.useEffect,L=f.useLayoutEffect,W=f.useDebugValue;function $(e,u){var t=u(),s=x({inst:{value:t,getSnapshot:u}}),r=s[0].inst,n=s[1];return L(function(){r.value=t,r.getSnapshot=u,E(r)&&n({inst:r})},[e,t,u]),G(function(){return E(r)&&n({inst:r}),e(function(){E(r)&&n({inst:r})})},[e]),W(t),t}function E(e){var u=e.getSnapshot;e=e.value;try{var t=u();return!g(e,t)}catch{return!0}}function k(e,u){return u()}var C=typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"?k:$;h.useSyncExternalStore=f.useSyncExternalStore!==void 0?f.useSyncExternalStore:C});var O=d((Q,D)=>{"use strict";D.exports=w()});var R=d(M=>{"use strict";/**
 * @license React
 * use-sync-external-store-shim/with-selector.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var m=V(),U=O();function X(e,u){return e===u&&(e!==0||1/e===1/u)||e!==e&&u!==u}var A=typeof Object.is=="function"?Object.is:X,B=U.useSyncExternalStore,F=m.useRef,H=m.useEffect,J=m.useMemo,K=m.useDebugValue;M.useSyncExternalStoreWithSelector=function(e,u,t,s,r){var n=F(null);if(n.current===null){var c={hasValue:!1,value:null};n.current=c}else c=n.current;n=J(function(){function S(o){if(!p){if(p=!0,l=o,o=s(o),r!==void 0&&c.hasValue){var i=c.value;if(r(i,o))return v=i}return v=o}if(i=v,A(l,o))return i;var b=s(o);return r!==void 0&&r(i,b)?(l=o,i):(l=o,v=b)}var p=!1,l,v,j=t===void 0?null:t;return[function(){return S(u())},j===null?void 0:function(){return S(j())}]},[u,t,s,r]);var a=B(e,n[0],n[1]);return H(function(){c.hasValue=!0,c.value=a},[a]),K(a),a}});var q=d((Y,N)=>{"use strict";N.exports=R()});var y=I(q()),z=y.default??y,Z=z,{useSyncExternalStoreWithSelector:ee}=z;export{Z as default,ee as useSyncExternalStoreWithSelector};

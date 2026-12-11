/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "index.html",
    "revision": "6b7063e65d5e41836da22361005255bb"
  }, {
    "url": "favicon.ico",
    "revision": "7e72d2f444893e54a5314282bb517072"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/web-CBVEyPgk.js",
    "revision": null
  }, {
    "url": "assets/vendor-react-C-nel6-6.js",
    "revision": null
  }, {
    "url": "assets/vendor-pdf-DieyORuV.js",
    "revision": null
  }, {
    "url": "assets/vendor-motion-BS8VB9He.js",
    "revision": null
  }, {
    "url": "assets/vendor-icons-DAugHqjk.js",
    "revision": null
  }, {
    "url": "assets/vendor-firebase-CjrtaRc6.js",
    "revision": null
  }, {
    "url": "assets/vendor-charts-CPjaT_g1.js",
    "revision": null
  }, {
    "url": "assets/vendor-ai-BpRkNtKl.js",
    "revision": null
  }, {
    "url": "assets/purify.es-CAi2OJFm.js",
    "revision": null
  }, {
    "url": "assets/index.es-BICjczUa.js",
    "revision": null
  }, {
    "url": "assets/index-DmaptHQr.js",
    "revision": null
  }, {
    "url": "assets/index-Btaw5PxO.css",
    "revision": null
  }, {
    "url": "assets/data-waec-BZl2xkfL.js",
    "revision": null
  }, {
    "url": "assets/data-postutme-C2edk7pF.js",
    "revision": null
  }, {
    "url": "assets/data-neco-C8jkRChr.js",
    "revision": null
  }, {
    "url": "assets/data-jamb-DxxMNo2Z.js",
    "revision": null
  }, {
    "url": "assets/app-hubs-BwR8aU0P.js",
    "revision": null
  }, {
    "url": "assets/app-education-DgO8fPBS.js",
    "revision": null
  }, {
    "url": "efado_jamb_cbt_192.png",
    "revision": "ae51fe6ca0c859756f7c2d3ae5d94e63"
  }, {
    "url": "efado_super_app_192.png",
    "revision": "42686f186abace64fa4389bfa4e057b5"
  }, {
    "url": "efado_super_app_512.png",
    "revision": "50bd110d892bef312d6c77bb9bbbcbd7"
  }, {
    "url": "efado_super_app_maskable_512.png",
    "revision": "ebc039301c622646ad3aa73b9b9375eb"
  }, {
    "url": "manifest.webmanifest",
    "revision": "b86915d2503efe8841f5aa518b4ca95b"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));

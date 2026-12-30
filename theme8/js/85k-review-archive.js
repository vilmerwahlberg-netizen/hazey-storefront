/* Visningsarkiv från de tidigare enskilda 5 g-sidorna. Endast läsning.
   Nyehandel äger alla nya kundomdömen, svar och moderering. */
(function () {
  "use strict";
  var H = window.HZ8;

  // Vid senare import ersätter Nyehandel motsvarande arkivpost, inklusive
  // namn, anonymitet och butikssvar. Text ensam identifierar inte en post.
  function key(row) {
    var seconds = Math.floor(Date.parse(row.created_at) / 1000);
    return JSON.stringify([seconds, +row.rating, String(row.review || "").normalize("NFC").trim().replace(/\s+/g, " ")]);
  }

  function merge(live, archived) {
    if (!archived.length) return live;
    var list = (live || []).slice();
    var seen = new Set(list.map(key));
    archived.forEach(function (row) {
      var id = key(row);
      if (seen.has(id)) return;
      seen.add(id);
      list.push(row);
    });
    return list.sort(function (a, b) {
      return (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0);
    });
  }

  function read(data, pid, path) {
    if (!data || data.product !== pid || data.path !== path || !Array.isArray(data.reviews)) return [];
    return data.reviews.filter(function (r) {
      return r && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 &&
        typeof r.date === "string" && Number.isFinite(Date.parse(r.date)) &&
        typeof r.text === "string" && r.text.trim() && typeof r.strain === "string" && r.strain.trim();
    }).map(function (r) {
      return { created_at: r.date, rating: r.rating, review: r.text, archiveStrain: r.strain, anonymous: true };
    });
  }

  // Ett litet statiskt anrop för rätt huvudprodukt oavsett vald variant.
  // Cache och timeout för arkivet är frikopplade från det vanliga API:t.
  H.withReviewArchive = function (pid, assetBase, nativeReviews) {
    if (!assetBase || [278, 281, 284, 287].indexOf(pid) < 0) return nativeReviews;
    var path = location.pathname.split("/").slice(0, 4).join("/");
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 3200);
    var archive = fetch(assetBase + "omdomen-5g/" + pid + ".json", {
      credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal
    }).then(function (res) {
      return res.ok ? res.json() : null;
    }).then(function (json) {
      return read(json, pid, path);
    }).catch(function () { return []; }).finally(function () { clearTimeout(timer); });
    return Promise.all([nativeReviews, archive]).then(function (pair) {
      return merge(pair[0], pair[1]);
    });
  };
})();

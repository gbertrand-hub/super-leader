import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const page=readFileSync(new URL("../src/app/dashboard/canton-visitors/page.tsx",import.meta.url),"utf8");
const actions=readFileSync(new URL("../src/app/actions/canton-visitors.ts",import.meta.url),"utf8");
const poster=readFileSync(new URL("../src/app/dashboard/canton-visitors/qr-poster/page.tsx",import.meta.url),"utf8");
const qr=readFileSync(new URL("../src/components/canton/canton-qr-actions.tsx",import.meta.url),"utf8");
test("reception staff land on their operational screen by default",()=>{
 assert.match(page,/isReception&&!isSenior&&!isManager\?"reception":"dashboard"/);
 assert.match(page,/show:isSenior\|\|isManager\|\|isReception/);
});
test("new visit registration and QR sharing are accessible from the reception desk",()=>{
 assert.match(page,/data-canton-reception-qr="true"/);
 assert.match(page,/CantonQrActions locale=/);
 assert.match(page,/routeByView\.appointments\+"&site="/);
 assert.match(qr,/shareOne\(arrivalUrl,"arrival"\)/);
 assert.match(qr,/shareOne\(feedbackUrl,"feedback"\)/);
});
test("changing a staff role preserves the currently selected office",()=>{
 assert.match(actions,/view=admin&site="\+encodeURIComponent\(siteId\)\+"&success=/);
});
test("QR poster allows site-scoped reception and manager, not arbitrary staff",()=>{
 assert.match(poster,/allowedLocalRole=assignment&&\["reception","manager"\]/);
 assert.match(poster,/eq\("site_id",qrSite.visitor_site_id\)/);
 assert.match(poster,/if\(!office\|\|!\(allowedLocalRole\|\|legacyHqReception\)\)/);
});
test("production reception module does not claim that actual data are fictitious",()=>{
 assert.match(page,/process\.env\.VERCEL_ENV !== "production"/);
});
test("QR poster French labels have no stale encoding damage",()=>{
 assert.match(poster,/QR ARRIVÉE/);
 assert.doesNotMatch(poster,/├|┬|ÔÇ/);
});

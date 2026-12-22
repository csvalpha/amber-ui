import { JSONAPICache } from '@warp-drive/json-api';
import { useLegacyStore } from '@warp-drive/legacy';
import {
  Model,
  restoreDeprecatedModelRequestBehaviors,
} from '@warp-drive/legacy/model';

// The app is built on adapters/serializers and on the store and record request
// methods (findRecord, query, save, reload, destroyRecord). Opt into them
// explicitly, as @warp-drive/legacy supports, instead of through the
// deprecated implicit setup of the 'ember-data/store' service.
restoreDeprecatedModelRequestBehaviors(Model);

const LegacyStore = useLegacyStore({
  linksMode: false,
  legacyRequests: true,
  cache: JSONAPICache,
});

export default class StoreService extends LegacyStore {
  // Lists without their own perPage; the API allows at most 50
  perPage = 25;

  // A new record has no id yet, so there is nothing to load for it. WarpDrive
  // tries to anyway when another record of the same hasMany still has to be
  // loaded. In production that becomes a request without an id or filter, and
  // the API returns every record (GET /form/responses).
  request(request) {
    if (request.op === 'findHasMany') {
      const records = request.records.filter(({ id }) => id !== null);
      return super.request({ ...request, records });
    }

    return super.request(request);
  }

  async queryPaged(modelName, params) {
    let result = await this.query(modelName, this.processParams(params));
    result.meta.totalPages = result.meta.page_count;
    result.meta.page = parseInt(params.page.number, 10);

    return result;
  }

  processParams(params) {
    // Convert UI params to Backend params
    params.page = {
      number: params.page || 1,
      size: params.perPage || this.perPage,
    };

    return params;
  }
}

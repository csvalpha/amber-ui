import ApplicationSerializer from 'amber-ui/serializers/application';
import { isNone } from '@ember/utils';

// What CollectionResource.creatable_fields accepts in amber-api (updatable_fields is the same),
// the other attributes are read only
const WRITABLE_ATTRIBUTES = ['name', 'date', 'importFile', 'maxUserAmount'];

export default class DebitCollectionSerializer extends ApplicationSerializer {
  serializeAttribute(snapshot, json, key) {
    if (!WRITABLE_ATTRIBUTES.includes(key)) {
      return;
    }
    // Without a cap the API uses its default (200); null would be rejected
    if (key === 'maxUserAmount' && isNone(snapshot.attr(key))) {
      return;
    }
    super.serializeAttribute(...arguments);
  }
}

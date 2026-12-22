import Transform from '@ember-data/serializer/transform';

export default class Raw extends Transform {
  deserialize(serialized) {
    return serialized == null ? {} : serialized;
  }

  serialize(deserialized) {
    return deserialized == null ? {} : deserialized;
  }
}

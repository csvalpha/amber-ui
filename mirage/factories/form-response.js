import { Factory } from 'miragejs';

export default Factory.extend({
  afterCreate(response, server) {
    response.user = server.create('user');
  },
});

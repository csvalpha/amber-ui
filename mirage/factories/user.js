import { Factory } from 'ember-cli-mirage';
import { faker } from '@faker-js/faker';

export default Factory.extend({
  activatedAt: () => faker.date.past({ years: 10 }),
  address: faker.location.streetAddress,
  foodPreferences: () =>
    faker.helpers.arrayElement([null, "pinda's", 'noten', 'lactose']),
  avatarThumbUrl: '/images/fallback/avatar_thumb_default.png',
  birthday: () =>
    faker.date
      .birthdate({ min: 18, max: 38 })
      .toLocaleDateString('nl')
      .replace(/\//g, '-'),
  city: faker.location.city,
  email: faker.internet.email,
  emergencyContact: faker.person.firstName,
  emergencyNumber: faker.phone.number,
  loginEnabled: faker.datatype.boolean,
  firstName: faker.person.firstName,
  lastName: faker.person.lastName,
  lastNamePrefix: () =>
    faker.helpers.arrayElement([null, 'van', 'der', 'van de']),
  nickname: faker.person.firstName,
  phoneNumber: faker.phone.number,
  postcode: faker.location.zipCode,
  startStudy: () => faker.date.past({ years: 10 }),
  study: faker.person.jobArea,
  username: faker.internet.username,

  almanakSubscriptionPreference: () =>
    faker.helpers.arrayElement(['no_subscription', 'digital', 'physical']),
  digtusSubscriptionPreference: () =>
    faker.helpers.arrayElement(['no_subscription', 'digital', 'physical']),
  picturePublicationPreference: () =>
    faker.helpers.arrayElement([
      'always_publish',
      'always_ask',
      'never_publish',
    ]),
  ifesDataSharingPreference: faker.datatype.boolean,
  infoInAlmanak: faker.datatype.boolean,
  userDetailsSharingPreference: () =>
    faker.helpers.arrayElement(['hidden', 'members_only', 'all_users']),

  createdAt: () => faker.date.past({ years: 10 }),
  updatedAt: () => faker.date.past({ years: 10 }),
});

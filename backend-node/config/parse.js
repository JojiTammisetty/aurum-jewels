import Parse from 'parse/node';

Parse.initialize(
  process.env.PARSE_APP_ID || '6NFr7GCTpKS1qAy7qI6lsW9xgoPLOvVKjdN61fmm',
  process.env.PARSE_MASTER_KEY || 'mIOvNzib2QKCbdqc8CW2xgpuVSpo8clGSTuHtWxH'
);
Parse.serverURL = 'https://parseapi.back4app.com';
Parse.masterKey = process.env.PARSE_MASTER_KEY || 'mIOvNzib2QKCbdqc8CW2xgpuVSpo8clGSTuHtWxH';

export default Parse;

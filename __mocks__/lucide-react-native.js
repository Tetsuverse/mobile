const React = require('react');
const { View } = require('react-native');

module.exports = new Proxy(
  {},
  {
    get: (_target, prop) => {
      const IconMock = (props) => React.createElement(View, { ...props, testID: `icon-${String(prop)}` });
      return IconMock;
    },
  }
);

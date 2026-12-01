'use strict';

var lex = require('../');

function position(line, column) {
  return {line: line, column: column};
}

test('wrapped attributes preserve interpolation and following token locations', function() {
  var tokens = lex(
    'p before #[a(\n  href="/home"\n) home] after\nsection next'
  );
  var attr = tokens.find(function(token) {
    return token.type === 'attribute';
  });
  expect(attr.loc.start).toEqual(position(2, 3));
  var end = tokens.find(function(token) {
    return token.type === 'end-pug-interpolation';
  });
  expect(end.loc.start).toEqual(position(3, 7));
  expect(end.loc.end).toEqual(position(3, 8));
  var following = tokens.find(function(token) {
    return token.type === 'tag' && token.val === 'section';
  });
  expect(following.loc.start).toEqual(position(4, 1));
  expect(
    tokens
      .filter(function(token) {
        return token.type === 'text';
      })
      .map(function(token) {
        return token.val;
      })
  ).toEqual(['before ', 'home', ' after', 'next']);
});

test('a later-line attribute error retains its source line', function() {
  try {
    lex('p #[a(\n  href=) broken]', {filename: 'wrapped.pug'});
    throw new Error('Expected an attribute syntax error');
  } catch (err) {
    expect(err.code).toBe('PUG:SYNTAX_ERROR');
    expect(err.line).toBe(2);
  }
});

test('unclosed inline interpolation cannot consume a later tag', function() {
  expect(function() {
    lex('p #[em unfinished\np next');
  }).toThrow(
    'End of line was reached with no closing bracket for interpolation.'
  );
});

test('unclosed interpolation in a pipeless block errors on its own line', function() {
  [
    'p.\n  see #[a(\ndiv ) home] tail\nspan next',
    'p.\n  see #[a(\n  more text in the block\ndiv(title="x") ) home] tail',
  ].forEach(function(src) {
    try {
      lex(src, {filename: 'pipeless.pug'});
      throw new Error('Expected a missing bracket error');
    } catch (err) {
      expect(err.code).toBe('PUG:NO_END_BRACKET');
      expect(err.line).toBe(2);
    }
  });
});

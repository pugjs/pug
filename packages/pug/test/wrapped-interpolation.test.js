'use strict';

var pug = require('../');

var wrapped = 'a(\n  href="/home",\n  title="Home"\n) home';

test('tag interpolation accepts wrapped attributes with following text and tags', function() {
  expect(pug.render('p before #[' + wrapped + '] after\nsection next')).toBe(
    '<p>before <a href="/home" title="Home">home</a> after</p><section>next</section>'
  );
});

test('wrapped attributes work in nested and adjacent interpolations', function() {
  expect(pug.render('p #[strong #[' + wrapped + ']] #[em done]')).toBe(
    '<p><strong><a href="/home" title="Home">home</a></strong> <em>done</em></p>'
  );
});

test('single-line tag interpolation in a pipeless block stays unchanged', function() {
  expect(
    pug.render('p.\n  first #[em one]\n  second #[em two]\nsection next')
  ).toBe(
    '<p>first <em>one</em>\nsecond <em>two</em></p><section>next</section>'
  );
});

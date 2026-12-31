import assert from 'node:assert/strict';
import test from 'node:test';
import { speakVietnamese, stopVietnameseSpeech } from '../src/lib/game-audio.ts';

const english = { lang: 'en-US', name: 'English default' };
const vietnamese = { lang: 'vi-VN', name: 'Nam Minh' };
const femaleVietnamese = { lang: 'vi-VN', name: 'Microsoft HoaiMy Online (Natural)' };

function mockSpeech(t, initialVoices) {
  const synthesis = new EventTarget();
  const spoken = [];
  let voices = initialVoices;
  synthesis.getVoices = () => voices;
  synthesis.cancel = () => {};
  synthesis.speak = (utterance) => spoken.push(utterance);

  globalThis.window = { speechSynthesis: synthesis, setTimeout, clearTimeout };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  t.after(() => {
    stopVietnameseSpeech();
    delete globalThis.window;
    delete globalThis.SpeechSynthesisUtterance;
  });

  return {
    spoken,
    updateVoices(nextVoices) {
      voices = nextVoices;
      synthesis.dispatchEvent(new Event('voiceschanged'));
    },
  };
}

test('speech prefers a known Vietnamese female voice over other available voices', (t) => {
  const { spoken } = mockSpeech(t, [english, vietnamese, femaleVietnamese]);
  speakVietnamese('Chúc mừng năm mới!', true);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].voice, femaleVietnamese);
  assert.equal(spoken[0].lang, 'vi-VN');
});

test('speech waits for a Vietnamese voice and replaces the previous pending line', (t) => {
  const { spoken, updateVoices } = mockSpeech(t, []);
  speakVietnamese('Câu cũ', true);
  updateVoices([english]);
  assert.equal(spoken.length, 0);

  speakVietnamese('Câu mới', true);
  updateVoices([english, vietnamese]);
  updateVoices([english, vietnamese, femaleVietnamese]);
  assert.equal(spoken.length, 1);
  assert.equal(spoken[0].text, 'Câu mới');
  assert.equal(spoken[0].voice, vietnamese);
});

test('stopping speech discards the line waiting for voices', (t) => {
  const { spoken, updateVoices } = mockSpeech(t, [english]);
  speakVietnamese('Câu chờ', true);
  stopVietnameseSpeech();
  updateVoices([femaleVietnamese]);
  assert.equal(spoken.length, 0);
});

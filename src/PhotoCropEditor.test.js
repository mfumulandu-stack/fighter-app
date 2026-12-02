/** @jest-environment jsdom */
import React from 'react';
import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import PhotoCropEditor from './PhotoCropEditor';

const L = (de) => de;
let container;
let realImage;
let realCreate;
let realRevoke;
let realGetContext;
let realToBlob;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  realImage = window.Image;
  realCreate = URL.createObjectURL;
  realRevoke = URL.revokeObjectURL;
  URL.createObjectURL = () => 'blob:fake';
  URL.revokeObjectURL = () => {};
  window.Image = class {
    constructor() { this.naturalWidth = 4000; this.naturalHeight = 3000; }
    set src(v) { this._src = v; setTimeout(() => this.onload && this.onload(), 0); }
    get src() { return this._src; }
  };
  realGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function () {
    this.__calls = this.__calls || [];
    const calls = this.__calls;
    return { clearRect() {}, fillRect() {}, fillStyle: '', drawImage(...a) { calls.push(a); } };
  };
  realToBlob = HTMLCanvasElement.prototype.toBlob;
  HTMLCanvasElement.prototype.toBlob = function (cb, type, q) { this.__blobArgs = [type, q, this.width, this.height]; global.__lastBlobArgs = this.__blobArgs; cb(new Blob(['x'], { type })); };
});

afterEach(() => {
  ReactDOM.unmountComponentAtNode(container);
  container.remove();
  window.Image = realImage;
  URL.createObjectURL = realCreate;
  URL.revokeObjectURL = realRevoke;
  HTMLCanvasElement.prototype.getContext = realGetContext;
  HTMLCanvasElement.prototype.toBlob = realToBlob;
});

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 5)); });

test('zeigt Raster, Regler und zwei Vorschauen; Speichern liefert 800x1067-JPEG', async () => {
  const onDone = jest.fn();
  const onCancel = jest.fn();
  act(() => {
    ReactDOM.render(<PhotoCropEditor file={new Blob(['a'])} L={L} onDone={onDone} onCancel={onCancel} />, container);
  });
  await flush();
  expect(container.textContent).toContain('BILDAUSSCHNITT');
  expect(container.querySelector('input[type=range]')).not.toBeNull();
  expect(container.querySelectorAll('canvas').length).toBe(2);
  // Raster: Kreis mit gestricheltem Rand ist vorhanden
  expect(container.innerHTML).toContain('dashed');
  const save = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Speichern');
  await act(async () => { save.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(onDone.mock.calls[0][0]).toBeInstanceOf(Blob);
  expect(global.__lastBlobArgs).toEqual(['image/jpeg', 0.85, 800, 1067]);
  expect(onCancel).not.toHaveBeenCalled();
});

test('Abbrechen ruft onCancel', async () => {
  const onCancel = jest.fn();
  act(() => { ReactDOM.render(<PhotoCropEditor file={new Blob(['a'])} L={L} onDone={() => {}} onCancel={onCancel} />, container); });
  await flush();
  const b = [...container.querySelectorAll('button')].find((x) => x.textContent === 'Abbrechen');
  await act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test('nicht lesbares Bild: onLoadError statt Absturz', async () => {
  window.Image = class {
    set src(v) { setTimeout(() => this.onerror && this.onerror(), 0); }
  };
  const onLoadError = jest.fn();
  act(() => { ReactDOM.render(<PhotoCropEditor file={new Blob(['a'])} L={L} onDone={() => {}} onCancel={() => {}} onLoadError={onLoadError} />, container); });
  await flush();
  expect(onLoadError).toHaveBeenCalledTimes(1);
});

test('Speichern ist gesperrt, solange das Bild nicht geladen ist', () => {
  act(() => { ReactDOM.render(<PhotoCropEditor file={new Blob(['a'])} L={L} onDone={() => {}} onCancel={() => {}} />, container); });
  const save = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Speichern');
  expect(save.disabled).toBe(true);
});

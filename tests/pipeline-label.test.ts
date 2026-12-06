import { describe, expect, it } from 'vitest';
import { pipelineLabel } from '../src/lib/pipeline-label';
import { projects } from '../src/data/projects';

describe('pipelineLabel', () => {
  it('drops parentheticals and keeps the lead phrase', () => {
    expect(pipelineLabel('Upstox Market Data Feed V3 (WebSocket, protobuf)')).toBe('Upstox Market Data Feed V3');
    expect(pipelineLabel('Express API: order matcher + Socket.IO rooms')).toBe('Express API');
    expect(pipelineLabel('Redis pub/sub fan-out + last-traded-price cache')).toBe('Redis pub/sub fan-out');
    expect(pipelineLabel('CCTV / video / image input')).toBe('CCTV / video / image input');
    expect(pipelineLabel('ORB + FLANN feature matching for tracking')).toBe('ORB + FLANN feature…');
  });
  it('clips long text on a word boundary', () => {
    const l = pipelineLabel('Anomaly detection and wallet classification and community detection');
    expect(l.length).toBeLessThanOrEqual(26);
    expect(l.endsWith('…')).toBe(true);
  });
  it('gives every featured project at least 3 non-empty labels', () => {
    for (const p of projects.filter((x) => x.featured)) {
      const labels = p.architecture.pipeline.map((s) => pipelineLabel(s));
      expect(labels.length).toBeGreaterThanOrEqual(3);
      labels.forEach((l) => expect(l.length).toBeGreaterThan(0));
    }
  });
});

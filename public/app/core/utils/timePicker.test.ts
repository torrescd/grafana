import { toUtc, AbsoluteTimeRange, TimeRange } from '@grafana/data';

import { getShiftedTimeRange, getZoomedTimeRange } from './timePicker';

export const setup = (options?: { direction?: number; range?: TimeRange }) => {
  const defaultOptions = {
    range: {
      from: toUtc('2019-01-01 10:00:00'),
      to: toUtc('2019-01-01 16:00:00'),
      raw: {
        from: 'now-6h',
        to: 'now',
      },
    },
    direction: 0,
  };

  return { ...defaultOptions, ...options };
};

describe('getShiftedTimeRange', () => {
  describe('when called with a direction of -1', () => {
    it('then it should return correct result', () => {
      const { range, direction } = setup({ direction: -1 });
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 04:00:00').valueOf(),
        to: toUtc('2019-01-01 10:00:00').valueOf(),
      };

      const result = getShiftedTimeRange(direction, range);

      expect(result).toEqual(expectedRange);
    });
  });

  describe('when called with a direction of 1', () => {
    it('then it should return correct result', () => {
      const { range, direction } = setup({ direction: 1 });
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 16:00:00').valueOf(),
        to: toUtc('2019-01-01 22:00:00').valueOf(),
      };

      const result = getShiftedTimeRange(direction, range);

      expect(result).toEqual(expectedRange);
    });
  });

  describe('when called with any other direction', () => {
    it('then it should return correct result', () => {
      const { range, direction } = setup({ direction: 0 });
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 10:00:00').valueOf(),
        to: toUtc('2019-01-01 16:00:00').valueOf(),
      };

      const result = getShiftedTimeRange(direction, range);

      expect(result).toEqual(expectedRange);
    });
  });

  describe('when called with a 24 hour range', () => {
    it('then it should shift by a full day', () => {
      const range: TimeRange = {
        from: toUtc('2019-01-02 00:00:00'),
        to: toUtc('2019-01-03 00:00:00'),
        raw: {
          from: '2019-01-02 00:00:00',
          to: '2019-01-03 00:00:00',
        },
      };
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 00:00:00').valueOf(),
        to: toUtc('2019-01-02 00:00:00').valueOf(),
      };

      const result = getShiftedTimeRange(-1, range);

      expect(result).toEqual(expectedRange);
    });
  });

  describe('when shifting forward beyond now', () => {
    it('then it should preserve the original duration', () => {
      jest.useFakeTimers().setSystemTime(toUtc('2019-01-03 12:00:00').toDate());

      const range: TimeRange = {
        from: toUtc('2019-01-02 00:00:00'),
        to: toUtc('2019-01-03 00:00:00'),
        raw: {
          from: '2019-01-02 00:00:00',
          to: '2019-01-03 00:00:00',
        },
      };
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-03 00:00:00').valueOf(),
        to: toUtc('2019-01-04 00:00:00').valueOf(),
      };

      const result = getShiftedTimeRange(1, range);

      expect(result).toEqual(expectedRange);

      jest.useRealTimers();
    });
  });
});

describe('getZoomedTimeRange', () => {
  describe('when called', () => {
    it('then it should return correct result', () => {
      const { range } = setup();
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 07:00:00').valueOf(),
        to: toUtc('2019-01-01 19:00:00').valueOf(),
      };

      const result = getZoomedTimeRange(range, 2);

      expect(result).toEqual(expectedRange);
    });
  });
  describe('when called with a timespan of 0', () => {
    it('then it should return a timespan of 30s', () => {
      const range = {
        from: toUtc('2019-01-01 10:00:00'),
        to: toUtc('2019-01-01 10:00:00'),
        raw: {
          from: 'now',
          to: 'now',
        },
      };
      const expectedRange: AbsoluteTimeRange = {
        from: toUtc('2019-01-01 09:59:45').valueOf(),
        to: toUtc('2019-01-01 10:00:15').valueOf(),
      };

      const result = getZoomedTimeRange(range, 2);

      expect(result).toEqual(expectedRange);
    });
  });
});

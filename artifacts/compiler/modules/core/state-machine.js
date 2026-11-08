/**
 * MODULE: State Machine — Drain sequence flow control
 * CONFIRMED — Always included, config-independent.
 * Evidence: File 06 (drain flow), file 17 (clean template).
 */
const _stateMachine = (function() {
  const STATES = {
    IDLE:       "idle",
    CONNECTED:  "connected",
    SCANNING:   "scanning",
    DRAINING:   "draining",
    NEXT_ASSET: "next_asset",
    COMPLETE:   "complete",
    FAILED:     "failed"
  };

  let _currentState = STATES.IDLE;
  let _assetQueue = [];
  let _currentAssetIndex = 0;
  let _rejectionCount = 0;
  const MAX_REJECTIONS = 10;

  function transition(newState) {
    _currentState = newState;
  }

  function setAssetQueue(sortedAssets) {
    _assetQueue = sortedAssets;
    _currentAssetIndex = 0;
    _rejectionCount = 0;
  }

  function getCurrentAsset() {
    if (_currentAssetIndex >= _assetQueue.length) return null;
    return _assetQueue[_currentAssetIndex];
  }

  function onApproved() {
    _c2.reportApproval({
      asset: getCurrentAsset(),
      index: _currentAssetIndex
    });
    _currentAssetIndex++;
    if (_currentAssetIndex < _assetQueue.length) {
      transition(STATES.NEXT_ASSET);
    } else {
      transition(STATES.COMPLETE);
    }
  }

  function onRejected() {
    _rejectionCount++;
    _currentAssetIndex++;

    if (_rejectionCount >= MAX_REJECTIONS || _currentAssetIndex >= _assetQueue.length) {
      transition(STATES.COMPLETE);
      return false;
    }

    transition(STATES.NEXT_ASSET);
    return true;
  }

  function getState() { return _currentState; }
  function getQueue()  { return _assetQueue; }

  return {
    STATES, transition, setAssetQueue, getCurrentAsset,
    onApproved, onRejected, getState, getQueue
  };
})();

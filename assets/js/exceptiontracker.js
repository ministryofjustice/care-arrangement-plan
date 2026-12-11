const MAX_DESCRIPTION_LENGTH = 100;

function sendExceptionEvent(data) {
  const endpoint = '/api/analytics/exception';

  if (navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    navigator.sendBeacon(endpoint, blob);
  } else {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      keepalive: true,
    }).catch(() => {
      // Silently fail - analytics shouldn't break user experience
    });
  }
}

export function logClientException(errorOrMessage, fatal = false) {
  if (window.analyticsEnvironmentEnabled === false) {
    return;
  }

  let rawDescription = '';
  if (errorOrMessage instanceof Error) {
    rawDescription = errorOrMessage.message || errorOrMessage.name || 'Error';
  } else if (typeof errorOrMessage === 'string') {
    rawDescription = errorOrMessage;
  } else if (errorOrMessage !== undefined && errorOrMessage !== null) {
    rawDescription = String(errorOrMessage);
  } else {
    rawDescription = 'Unknown error';
  }

  const eventData = {
    description: rawDescription.slice(0, MAX_DESCRIPTION_LENGTH),
    fatal: Boolean(fatal),
    currentPage: window.location.pathname,
  };

  sendExceptionEvent(eventData);
}

const setupExceptionTracking = () => {
  if (window.analyticsEnvironmentEnabled === false) {
    return;
  }

  window.addEventListener('error', (event) => {
    logClientException(event.error || event.message, true);
  });

  window.addEventListener('unhandledrejection', (event) => {
    logClientException(event.reason, false);
  });
};

export default setupExceptionTracking;
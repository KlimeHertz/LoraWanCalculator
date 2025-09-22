

class WebViewController:
    def __init__(self, webview):
        self.webview = webview

    def add_marker(self, lat, lng, label=None, id=None):
        """Add a marker to the map at the specified latitude and longitude."""
        js_code = f'addMarker({lat}, {lng}, "{label}", "{id}");'
        self.webview.evaluate_js(js_code)

    def clear_markers(self):
        """Clear all markers from the map."""
        self.webview.evaluate_js('clearMarkers();')

    def set_view(self, lat, lng, zoom):
        """Set the map view to the specified latitude, longitude, and zoom level."""
        js_code = f'setView({lat}, {lng}, {zoom});'
        self.webview.evaluate_js(js_code)
package pt.cravelha.app;

import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final long TEMPO_DO_LOGO = 1200; // milissegundos

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen arranque = SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);

        // Sem isto, a app abre tão depressa que o logo mal se vê
        long fim = SystemClock.uptimeMillis() + TEMPO_DO_LOGO;
        arranque.setKeepOnScreenCondition(() -> SystemClock.uptimeMillis() < fim);

        EdgeToEdge.enable(this);

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge().getWebView();
                if (webView.canGoBack()) webView.goBack();
                else moveTaskToBack(true);
            }
        });
    }
}

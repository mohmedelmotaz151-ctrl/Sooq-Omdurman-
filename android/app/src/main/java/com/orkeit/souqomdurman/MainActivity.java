package com.orkeit.souqomdurman;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SouqAdsPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

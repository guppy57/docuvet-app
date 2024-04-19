# prereqs
lots of accounts and credentials n shit

# prod build
update `expo.version`, `expo.ios.buildNumber`, and `expo.android.versionCode` in app.json

then:
```
eas build --profile production --platform all
```

submit:
```
eas submit --profile production --platform all
```

then goto play console and app store connect to do a new release with the new submitted build

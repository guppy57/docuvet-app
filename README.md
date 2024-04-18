# prereqs
lots of accounts and credentials n shit

# prod build
update `expo.version`, `expo.ios.buildNumber`, and `expo.android.versionCode`

then:
```
eas build --profile production --platform all
```

submit:
```
eas submit --profile production --platform all
```

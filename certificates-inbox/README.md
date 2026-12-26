# Certificates inbox

Drop a new certificate here and the website updates itself in about a minute.

1. On GitHub open this folder, then **Add file > Upload files** and drop the certificate (PDF, JPG or PNG). Commit.
2. The "Update certificates" action turns the PDF into an image, makes the thumbnail and adds the card to the site.
   The original file is moved to `processed/`.

**Title, issuer and date** are read automatically from Cisco Networking Academy and Oracle certificates.
For any other certificate, name the file like this and everything is filled in:

    2026-12-25__Linux-Essentials__Cisco-Networking-Academy.pdf
    2026-12-25__Course-Name__Issuer-Name__valid-until-2028-12.pdf   (valid-until part is optional)

A dash in the name becomes a space. If a title needs special characters (for example `&`), fix it afterwards in
`data/certificates.json`. Every change to that file also updates the site.

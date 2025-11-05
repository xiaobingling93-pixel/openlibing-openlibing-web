export default {
  data() {
    return {
      req: {},
    };
  },
  created() {
    const req = this.$route.params.req;
    if (req) {
      try {
        this.req = JSON.parse(decodeURI(window.atob(req)));
      } catch {
        this.req = {};
      }
    }
  },
  methods: {
    updateReq(...keys) {
      const params = this.$route.params;
      try {
        let pr = {};
        if (params.req) {
          pr = JSON.parse(decodeURI(window.atob(params.req)));
        }
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          pr[key] = this.req[key];
        }
        params.req = this.encodeReq(pr);
      } catch {
        params.req = this.encodeReq(this.req);
      }
      this.$router.replace({ name: this.$route.name, params });
    },
    parseReq() {
      const req = this.$route.params.req;
      if (req) {
        try {
          return JSON.parse(decodeURI(window.atob(req)));
        } catch {
          return null;
        }
      }
    },
    encodeReq(req) {
      return window.btoa(encodeURI(JSON.stringify(req)));
    },
  },
};

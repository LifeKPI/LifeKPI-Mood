export type TranslationKeys = {
  emailVerification: {
    title: string
    description: string
    resend: string
    sending: string
    waitMinute: string
  }
  toasts: {
    verificationEmailSent: string
    verificationEmailError: string
  }
  language: {
    title: string
    description: string
    selection: string
    about: {
      title: string
      description: string
    }
  }
  sections: {
    manager: {
      title: string
      description: string
      dragAndDrop: string
      hide: string
      show: string
      reset: string
      orientation: {
        title: string
        description: string
        vertical: string
        horizontal: string
      }
    }
    names: {
      overview: string
      calendar: string
      events: string
      tasks: string
      goals: string
      habits: string
      support: string
      contacts: string
      mood: string
      notes: string
      assistant: string
      finance: string
      medicine: string
      workouts: string
      pomodoro: string
    }
    categories: {
      main: string
      additional: string
      health: string
      records: string
      finances: string
      productivity: string
    }
  }
  notifications: {
    settings: {
      title: string
      description: string
      general: {
        title: string
        enable: string
        desktop: string
        sound: string
        toast: {
          show: string
          description: string
          test: string
          sound: string
          soundDescription: string
        }
        enableAllTitle: string
        enableAllDescription: string
        browserNotSupported: string
        blockedInBrowser: string
        requiresPermission: string
      }
      categories: {
        title: string
        habits: string
        goals: string
        events: string
        medicine: string
        achievements: string
      }
      schedule: {
        title: string
        dailyReminder: string
        reminderTime: string
        weeklyReport: string
        first: string
        second: string
        doNotDisturb: {
          title: string
          start: string
          end: string
        }
      }
      info: {
        title: string
        description: string
      }
    }
  }
  settings: {
    logout: {
      title: string
      description: string
      confirm: string
      action: string
    }
    themeSelector: {
      description: string
    }
    languageSelection: {
      description: string
    }
  }
  overview: {
    configureWidgets: string
  }
  widgets: {
    settings: {
      title: string
      description: string
      addWidget: string
      removeWidget: string
      configureWidget: string
      widgetSize: string
      widgetPosition: string
      widgetType: string
      widgetTitle: string
      widgetDescription: string
      saveChanges: string
      cancelChanges: string
      resetToDefault: string
      confirmReset: string
      noWidgets: string
      addFirstWidget: string
      dragToReorder: string
      widgetPreview: string
      applyChanges: string
      customizeLayout: string
      layoutOptions: string
      refreshInterval: string
      dataSource: string
      displayOptions: string
      advanced: string
      layout: {
        horizontal: string
        vertical: string
      }
    }
    names: {
      tasks: string
      calendar: string
      goals: string
      habits: string
      notes: string
      welcomeMessage: string
      lifeProgress: string
      metricsHero: string
      timeBasedSections: string
      lifeMoments: string
      medicine: string
      finance: string
      mood: string
      workouts: string
      events: string
      contacts: string
      quickAccess: string
      [key: string]: string
    }
    tasksWidget: {
      title: string
      addTask: string
      priority: {
        high: string
        medium: string
        low: string
      }
      date: {
        today: string
        tomorrow: string
      }
      ariaLabels: {
        markComplete: string
        markIncomplete: string
      }
    }
    metricsHero: {
      title: string
      timeFrames: {
        today: string
        week: string
        month: string
        year: string
      }
      categories: {
        tasks: string
        habits: string
        mood: string
        finance: string
      }
      emptyStates: {
        noTasks: string
        noHabits: string
        notMarked: string
        noData: string
      }
    }
    lifeProgressWidget: {
      trackingEvent: string
      setupRequired: {
        life: string
        holiday: string
        custom: string
        timeBased: string
      }
      openSettings: string
      widgetSettings: string
      eventType: {
        label: string
        life: string
        endOfDay: string
        endOfWeek: string
        endOfMonth: string
        endOfYear: string
        holiday: string
        custom: string
      }
      countDirection: {
        label: string
        up: string
        down: string
      }
      colorTheme: {
        label: string
      }
      displaySettings: {
        label: string
        showDates: string
        showMilliseconds: string
        showWarnings: string
        showTotalYears: string
      }
      timeUnits: {
        years: string
        days: string
        hours: string
        minutes: string
        seconds: string
        milliseconds: string
        months: string
        yearsShort: string
        daysShort: string
        hoursShort: string
        minutesShort: string
        secondsShort: string
      }
      labels: {
        lived: string
        remaining: string
        total: string
        done: string
        widgetSettings: string
      }
      warning: {
        message: string
      }
      customEvents: {
        label: string
        add: string
        select: string
        delete: string
        namePlaceholder: string
        empty: string
      }
      holiday: {
        label: string
      }
      lifeDates: {
        birthDate: string
        targetDate: string
        calculatedAge: string
        error: string
      }
      warningThreshold: {
        label: string
      }
    }
    timeBasedSections: {
      sections: {
        now: {
          title: string
          subtitle: string
        }
        today: {
          title: string
          subtitle: string
        }
        upcoming: {
          title: string
          subtitle: string
        }
      }
      emptyMessages: {
        now: string
        today: string
        upcoming: string
      }
      status: {
        completed: string
        today: string
        yesterday: string
        tomorrow: string
        inDays: string
      }
      actions: {
        markMood: string
        markHabits: string
        completeTasks: string
        addTransaction: string
        startPomodoro: string
      }
      priorities: {
        high: string
        medium: string
        low: string
      }
      navigation: {
        previousSection: string
        nextSection: string
        goToSection: string
      }
    }
    financeStats: {
      addTransaction: {
        title: string
        label: string
        transaction: string
      }
      income: string
      expenses: string
      balance: string
      monthlyAnalytics: {
        incomeTitle: string
        expensesTitle: string
        savingsTitle: string
        balanceTitle: string
        thisMonth: string
        noIncome: string
        noExpenses: string
        noSavingsData: string
        ofIncome: string
        incomeMinusExpenses: string
        categoriesOne: string
        categoriesFew: string
        categoriesMany: string
        byCategoriesTitle: string
        noExpensesThisMonth: string
      }
    }
    moodStats: {
      addMood: {
        title: string
        label: string
        mood: string
      }
      averageMood: string
      frequentFactor: string
      recordStreak: string
      totalEntries: string
      moodLabels: {
        excellent: string
        good: string
        normal: string
        bad: string
        veryBad: string
        unknown: string
      }
      factors: {
        hobby: string
        work: string
        family: string
        health: string
        sport: string
        sleep: string
        nutrition: string
        creativity: string
        rest: string
        communication: string
        weather: string
        finances: string
        food: string
        education: string
        travel: string
        games: string
        books: string
        movies: string
        music: string
        relationships: string
        shopping: string
        socialMedia: string
        friends: string
        events: string
        medicines: string
        walk: string
        holiday: string
        prayer: string
        other: string
        [key: string]: string
      }
      distribution: {
        title: string
        noRecords: string
        previousPeriod: string
        nextPeriod: string
        periodWeek: string
        periodMonth: string
        periodYear: string
      }
      analytics: {
        title: string
        previousPeriod: string
        nextPeriod: string
        periodWeek: string
        periodMonth: string
        periodYear: string
      }
      addAnotherDay: {
        title: string
        description: string
        cancel: string
        confirm: string
      }
      form: {
        newEntry: string
        editEntry: string
        howDoYouFeel: string
        whatInfluenced: string
        notes: string
        savedChanges: string
        great: string
        addMoodForAnotherDay: string
        cancel: string
        back: string
        next: string
        save: string
        add: string
        showAllFactors: string
        hideAllFactors: string
        notePlaceholder: string
        successUpdated: string
        successCreated: string
        done: string
        exit: string
        selectDate: string
        dateRequired: string
        closeTitle: string
        closeNewWarning: string
        closeEditWarning: string
        closeConfirm: string
      }
      list: {
        title: string
        moodLabel: string
        sortLabel: string
        allMoods: string
        sortByDate: string
        sortByMood: string
        filters: string
        showNumbers: string
        showEmojis: string
        today: string
        yesterday: string
        actions: string
        edit: string
        delete: string
      }
    }
    mood: {
      analytics: {
        title: string
        previousPeriod: string
        nextPeriod: string
        periodWeek: string
        periodMonth: string
        periodYear: string
        readyToTrack: string
        selectMoodNow: string
        orAddWithNotes: string
        frequentFactors: string
        whatInfluenced: string
        selectFactors: string
        moodLabel: string
        moodSaved: string
        moodSavedSuccess: string
        timeLabel: string
        moodLabelsEmoji: {
          veryBad: string
          bad: string
          normal: string
          good: string
          excellent: string
        }
        moodLabelsNumber: {
          veryBad: string
          bad: string
          normal: string
          good: string
          excellent: string
        }
      }
      factors: {
        frequentFactors: string
        insufficientData: string
        previousPeriod: string
        nextPeriod: string
        periodWeek: string
        periodMonth: string
        periodYear: string
        periodLabel: string
      }
    }
    finance: {
      tabs: {
        payments: string
        statistics: string
        analytics: string
        budget: string
      }
    }
    currencySelector: {
      selectCurrency: string
      searchCurrency: string
      updated: string
      justNow: string
      minutesAgo: string
      hoursAgo: string
      notUpdated: string
      refresh: string
      refreshing: string
      error: string
    }
    pomodoroTutorial: {
      title: string
      step1: {
        title: string
        description: string
        taskLabel: string
        taskExample: string
      }
      step2: {
        title: string
        description: string
      }
      step3: {
        title: string
        description: string
        breakLabel: string
      }
      button: string
    }
  }
  support: {
    banner: {
      title: string
      description: string
      button: string
    }
    author: {
      title: string
      description: string
      supportProject: string
      supportDescription: string
      subscription: {
        monthly: string
        yearly: string
        basic: string
        free: string
        freeDescription: string
        plus: string
        plusDescription: string
        recommended: string
        bestPrice: string
        forever: string
        features: {
          basicFeatures: string
          aiAssistant: string
          analytics: string
          basicSupport: string
          lockedFeatures: string
          allBasicFeatures: string
          unlimitedAI: string
          unlimitedNotes: string
          goalsFinance: string
          medicineWorkouts: string
          dataExport: string
          premiumThemes: string
          prioritySupport: string
          twoMonthsGift: string
        },
        actions: {
          buyPlus: string
          plusActive: string
          renewSubscription: string
        },
        upgradeModal: {
          sectionLocked: string
          accessRequired: string
          later: string
          openPlus: string
        },
        currency: {
          ruble: string
          dollar: string
        },
        periods: {
          month: string
          year: string
        }
        savings: string
        currentSubscription: {
          title: string
          description: string
          status: string
          aiRequests: string
          expires: string
          trialPeriod: string
          plusActive: string
          freePlan: string
          unlimited: string
        }
        share: {
          title: string
          description: string
          copyLink: string
          copy: string
          shareVia: string
          share: string
          motivation: string
        }
        tabs: {
          overview: string
          share: string
        }
        stats: {
          activeUsers: string
          features: string
          support: string
        }
      }
      development: {
        title: string
        subtitle: string
        about: string
        features: {
          newFeatures: string
          improvements: string
          content: string
        }
      }
      share: {
        title: string
        description: string
        shareTitle: string
      }
    }
    tiers: {
      title: string
      popularChoice: string
      selectPlan: string
      pricePerMonth: string
      plans: {
        free: {
          name: string
          features: string[]
        }
        premium: {
          name: string
          features: string[]
        }
      }
    }
    referral: {
      title: string
      subtitle: string
      yourCode: string
      yourLink: string
      shareTitle: string
      shareText: string
      inviteCount: string
      achieved: string
      tabs: {
        rewards: string
        history: string
      }
      emptyState: {
        title: string
        description: string
      }
      status: {
        active: string
        pending: string
      }
      stats: {
        totalReferrals: string
        daysEarned: string
        nextReward: string
        referralsCount: string
      }
      rewards: {
        monthly: {
          title: string
          bonus: string
        }
        quarterly: {
          title: string
          bonus: string
        }
        semiannual: {
          title: string
          bonus: string
        }
      }
    }
    feedbackSection: {
      sections: {
        aboutUs: string
        help: string
        legal: string
      }
      version: string
      copy: string
      versionCopied: string
      helpArticles: string
      openHelpCenter: string
      contactUs: string
      contactSupport: string
      termsOfService: string
      privacyPolicy: string
      view: string
    }
  }
  privacy: {
    settings: {
      title: string
      description: string
      sections: {
        information: string
        actions: string
        account: string
      }
      actions: {
        deleteSectionData: string
        deleteSections: string
        deleteAllData: string
        deleteAll: string
        resetAccountTitle: string
        resetAccountDescription: string
      }
      account: {
        logOut: string
        logOutButton: string
        deleteAccount: string
        deleteButton: string
      }
      privacyMode: {
        title: string
        description: string
        toggle: string
        newFeature: string
        options: {
          hideAmounts: string
          hideContacts: string
          hideNotes: string
          hideDates: string
          autoLock: string
          lockTimeout: string
        }
      }
      reset: {
        title: string
        description: string
        button: string
        confirm: {
          title: string
          description: string
          reset: string
          resetting: string
          cancel: string
        }
      }
      info: {
        title: string
        description: string
      }
    }
    toasts: {
      resetSuccess: string
      resetError: string
    }
  }
  privacyIndicator: {
    mode: string
    protected: string
  }
  common: {
    cancel: string
    copy: string
    copied: string
    notSelected: string
    delete: string
    days: string
    datePicker: {
      placeholder: string
      prevMonth: string
      nextMonth: string
      prevYear: string
      nextYear: string
      prevYears: string
      nextYears: string
      today: string
      clear: string
    }
  }
  pwa: {
    update: {
      title: string
      description: string
      later: string
      updateNow: string
      updating: string
    }
  }
  pomodoro: {
    buttons: {
      reset: string
      start: string
      pause: string
      skip: string
      resetTimer: string
      skipSession: string
    }
    focusMode: {
      title: string
      exit: string
    }
    taskSelector: {
      title: string
      subtitle: string
      selectTask: string
      unbindTask: string
      totalTasks: string
      noActiveTasks: string
      openTasks: string
      noTasksFound: string
      searchPlaceholder: string
      close: string
      selectTaskLabel: string
    }
    ambientControl: {
      title: string
      description: string
      status: string
      trackSelection: string
      mySounds: string
      addCustomSound: string
      addCustomSoundDescription: string
      uploadSound: string
      uploading: string
      deleteSound: string
      close: string
      tracks: {
        waves: { label: string; description: string }
        rain: { label: string; description: string }
        whiteNoise: { label: string; description: string }
        library: { label: string; description: string }
        forestWind: { label: string; description: string }
        mountainRiver: { label: string; description: string }
        eveningThunder: { label: string; description: string }
        coffeehouse: { label: string; description: string }
        trainRide: { label: string; description: string }
        pinkNoise: { label: string; description: string }
        windChimes: { label: string; description: string }
        campfire: { label: string; description: string }
        waterfall: { label: string; description: string }
        underwater: { label: string; description: string }
        temple: { label: string; description: string }
        nightVillage: { label: string; description: string }
        jungle: { label: string; description: string }
      }
    }
  }
  calendar: {
    addTask: string
    showTasks: string
    hideTasks: string
    showChat: string
    hideChat: string
    previousWeek: string
    nextWeek: string
    unscheduled: string
    setTime: string
    enterTaskTitle: string
    sortSmartShort: string
    sortManualShort: string
    sortSmartTitle: string
    sortManualTitle: string
    sortMenuButtonTitle: string
    sortLaneLegend: string
    sortSmartCaption: string
    sortManualCaption: string
    status: {
      todo: string
      inProgress: string
      completed: string
      todoShort: string
      inProgressShort: string
      completedShort: string
    }
    delete: {
      title: string
      subtitle: string
      dontShowAgain: string
    }
    modal: {
      title: string
      titlePlaceholder: string
      date: string
      time: string
    }
    error: {
      firestorePermissionDenied: string
    }
  }
  sidebar: {
    title: string
    subtitle: string
    userFallback: string
    buttons: {
      settings: string
      logout: string
      collapse: string
      expand: string
    }
    plan: {
      free: string
      pro: string
      premium: string
    }
  }
  userSettings: {
    title: string
    description: string
    personalInfo: {
      title: string
      name: string
      namePlaceholder: string
      email: string
      birthDate: string
      targetDate: string
      targetAge: string
      ageWarning: string
    }
    actions: {
      save: string
      saving: string
      editProfile: string
    }
    subscription: {
      title: string
      currentSubscription: string
      expires: string
      cancelSubscription: string
      upgradePlan: string
      plans: {
        free: string
        plus: string
      }
    }
    verification: {
      title: string
      description: string
      status: {
        verified: string
        unverified: string
      }
      actions: {
        resend: string
        sending: string
        wait: string
      }
    }
    blogger: {
      title: string
      description: string
      status: {
        verified: string
        rejected: string
        pending: string
      }
      form: {
        name: string
        accountUrl: string
        followers: string
        category: string
        selectCategory: string
        categories: {
          lifestyle: string
          tech: string
          beauty: string
          fitness: string
          food: string
          travel: string
          business: string
          education: string
          other: string
        }
      }
      dates: {
        submitted: string
        verified: string
      }
      actions: {
        apply: string
        cancel: string
        submit: string
        submitting: string
      }
      info: string
    }
    sections: {
      basicInfo: string
      physical: string
      psychology: string
      lifeDates: string
    }
    validation: {
      nameLength: string
      targetDateAfterBirth: string
      waitVerification: string
    }
  }
  todo: {
    addTask: string
    overdue: string
    views: {
      list: string
      listShort: string
      kanban: string
      table: string
      eisenhower: string
    }
    subtasks: {
      one: string
      few: string
      many: string
    }
    quickAdd: {
      placeholder: string
      addButton: string
      defaultPlaceholder: string
    }
    emptyState: {
      noTasks: string
      firstTaskHint: string
      adjustFiltersHint: string
    }
    taskDetail: {
      sectionBasic: string
      sectionDescription: string
      sectionPlanning: string
      sectionMore: string
      moreDetails: string
      lessDetails: string
      timeNotSet: string
    }
    eisenhower: {
      fieldLabel: string
      doNowTitle: string
      doNowSubtitle: string
      scheduleTitle: string
      scheduleSubtitle: string
      delegateTitle: string
      delegateSubtitle: string
      eliminateTitle: string
      eliminateSubtitle: string
    }
  }
  welcome: {
    greetings: {
      welcome: string
      morning: string
      afternoon: string
      evening: string
      night: string
    }
    quotes: {
      defaultQuotes: {
        jobs: {
          text: string
          author: string
          role: string
        }
        churchill: {
          text: string
          author: string
          role: string
        }
        gandhi: {
          text: string
          author: string
          role: string
        }
        drucker: {
          text: string
          author: string
          role: string
        }
        lennon: {
          text: string
          author: string
          role: string
        }
      }
      actions: {
        edit: string
        reset: string
        save: string
        cancel: string
      }
      placeholder: string
    }
    time: {
      today: string
      showTime: string
    }
  }
  auth: {
    telegram: {
      processing: string
      error: string
    }
    entry: {
      loginTo: string
      signUpFor: string
      continueWithEmail: string
      dontHaveAccount: string
      alreadyHaveAccount: string
      signUp: string
      logIn: string
    }
    emailLink: {
      request: {
        firstNamePlaceholder: string
        emailPlaceholder: string
        consentPrefix: string
        consentAnd: string
        ctaLogin: string
        ctaRegister: string
        sendingLogin: string
        sendingRegister: string
        backToLogin: string
        backToSignUp: string
        validation: {
          acceptTerms: string
          enterNameAndEmail: string
          enterEmail: string
          sendError: string
          maybeSent: string
          tooManyRequests: string
          quotaExceeded: string
          invalidEmail: string
          unauthorizedDomain: string
          invalidContinueUrl: string
        }
      }
      processing: {
        title: string
        description: string
      }
      confirm: {
        title: string
        description: string
        emailPlaceholder: string
        continue: string
        requestNewLink: string
        invalidOrExpired: string
        timeout: string
      }
      sent: {
        titleLogin: string
        titleRegister: string
        descriptionWithEmail: string
        descriptionNoEmail: string
        passwordInstead: string
        resendMissingEmailError: string
        resend: string
        resendSending: string
        resendSuccessToast: string
        resendError: string
        changeEmail: string
      }
    }
    login: {
      title: string
      register: {
        prefix: string
        link: string
      }
      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        password: {
          label: string
          placeholder: string
          required: string
          latinOnly: string
        }
        remember: string
        forgotPassword: string
        submit: string
        submitting: string
      }
      theme: {
        toggleLight: string
        toggleDark: string
      }
    }
    register: {
      title: string
      haveAccount: {
        prefix: string
        link: string
      }
      form: {
        name: {
          label: string
          placeholder: string
          required: string
          latinOnly: string
        }
        email: {
          label: string
          placeholder: string
          required: string
        }
        password: {
          label: string
          placeholder: string
          required: string
          latinOnly: string
        }
        confirmPassword: {
          label: string
          placeholder: string
        }
        submit: string
        submitting: string
        consent: {
          terms: string
          termsLink: string
          privacy: string
          privacyLink: string
          marketing: string
          marketingLink: string
        }
      }
      validation: {
        latinOnly: string
        passwordMatch: string
        emailExists: string
        invalidFormat: string
        emailCheckError: string
        checkEmail: string
        userNotFound: string
      }
    }
    resetPassword: {
      title: string
      description: string
      success: string
      backToLogin: string
      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      title: string
      description: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>


      form: {
        email: {
          label: string
          placeholder: string
          required: string
        }
        submit: string
        submitting: string
      }
    }
  }
  loading: {
    text: string
    ariaLabel: string
  }
  taskWidget: {
    settings: {
      title: string
      displayMode: {
        label: string
        options: {
          all: string
          today: string
        }
      }
      done: string
    }
  }
  dataManagement: {
    title: string
    description: string
    dataCollection: {
      title: string
      description: string
    }
    export: {
      title: string
      description: string
      exportAll: string
      exportBySections: string
      lastExport: string
      onlyPlusOrTrial: string
      onlyPlusOrTrialTooltip: string
    }
  }
  onboarding: {
    welcome: {
      title: string
      next: string
      skip: string
    }
    trial: {
      title: string
      card1: {
        title: string
        description: string
      }
      card2: {
        title: string
        description: string
      }
      card3: {
        title: string
        description: string
      }
      startButton: string
      buttonSubtext: string
      applying: string
      termsOfService: string
      privacyPolicy: string
    }
    navigation: {
      back: string
      next: string
    }
  }
  pages: {
    mood: {
      tabs: {
        analytics: string
        distribution: string
        diary: string
      }
    }
  }
  subscription: {
    trial: string
    upgradeModal: {
      sectionLocked: string
      accessRequired: string
      later: string
      openPlus: string
    }
  }
  habits: {
    categoryNotFound: string
    selectCategory: string
    favorites: string
    categories: {
      general: string
      health: string
      fitness: string
      productivity: string
      education: string
      finance: string
      relationships: string
      spirituality: string
      creativity: string
      career: string
      personalDevelopment: string
    }
  }
}

export type DotNotation<T extends object> = {
  [K in keyof T & (string | number)]: T[K] extends object ? `${K}.${DotNotation<T[K]>}` : K
}[keyof T & (string | number)]

export type TranslationPath = DotNotation<TranslationKeys>

